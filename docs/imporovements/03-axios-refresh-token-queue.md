# Axios token refresh and asynchronous retries

When an access token expires, the first protected request can return `401`. The [Axios response interceptor](../../client/src/api/axiosClient.ts) keeps the caller’s promise pending while it refreshes the token and retries the request once. If the retry succeeds, the component receives the successful response. The user may notice a longer loading time, but they only need to click once.

## How three requests share one refresh

Suppose the dashboard sends three requests with the same expired access token. All three receive `401` while the first refresh is still in progress.

```text
Time flows downward

Request A             Request B             Request C
401                   401                   401
Start refresh         Await same promise    Await same promise
      │                       │                     │
      └───────── New token saved in Redux ───────────┘
Retry A               Retry B               Retry C
```

The waiting requests form a logical queue. Each interceptor call retains its own request configuration while suspended at `await`. There is no array of callbacks to maintain. Once the shared promise resolves, each request can retry independently and finish in any order.

## Which errors trigger a retry?

| Response | What Axios does |
| --- | --- |
| First `401` from a protected request | Start or join a refresh, then retry once on success |
| Another `401` from the retried request | Return the error to the caller |
| `401` from the interceptor’s refresh call | Clear Redux auth state, redirect to login if needed and reject all waiting requests |
| `403` for insufficient permissions | Pass the error to the caller without refreshing |
| `422` for incorrect login credentials, `409` for duplicate signup or `400` for invalid input | Pass the error to the form without refreshing |

The server reserves `401` for missing, invalid or expired tokens and invalid sessions. The interceptor also explicitly skips `/auth/login`, `/auth/register` and `/auth/refresh`, even if one returns `401`.

## How the asynchronous retry works

```ts
axiosClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as
      | InternalAxiosRequestConfig
      | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const skipRefresh = ["/auth/login", "/auth/register", "/auth/refresh"].includes(
      originalRequest.url?.split("?")[0] ?? "",
    );

    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      skipRefresh
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // Concurrent requests share one refresh. The request interceptor
    // attaches the updated Redux token when each request is retried.
    refreshInFlight ??= refreshAccessToken();
    await refreshInFlight;

    return axiosClient(originalRequest);
  },
);
```

1. **Check eligibility.** Axios needs the original request configuration to replay the request. The guard rejects errors that have no configuration, fail the status check, belong to an excluded endpoint or have already been retried.
2. **Mark this request.** `_retry` belongs to the individual request. Setting it before waiting prevents an endless loop if the retry also receives `401`.
3. **Start or join a refresh.** The `??=` operator calls `refreshAccessToken()` only when `refreshInFlight` is null or undefined. The first caller stores the promise. Other callers reuse it while it is pending.
4. **Wait for Redux.** `await refreshInFlight` pauses this interceptor call until refresh succeeds. If refresh rejects, the error propagates to every waiting caller and none of those requests retry.
5. **Return the retry.** `axiosClient(originalRequest)` runs the request interceptor again. It reads the new token from Redux and overwrites the old `Authorization` header. Returning this promise makes the original caller receive the retry’s result or error.

The promise is shared within one running client. A late `401` that arrives after the promise has been cleared can start another refresh.

## How the token gets updated

```ts
let refreshInFlight: Promise<void> | null = null;

async function refreshAccessToken() {
  try {
    const { data } =
      await refreshClient.post<ApiResponse<UserTokenResponse>>("/auth/refresh");
    const token = data.data?.accessToken;
    if (!token) {
      throw new Error("Access token missing from refresh response");
    }

    store.dispatch(setAccessToken(token));
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      store.dispatch(logout());
      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }
    throw error;
  } finally {
    refreshInFlight = null;
  }
}
```

The separate `refreshClient` has `withCredentials: true` and no response interceptor. The browser sends the eligible HttpOnly refresh cookie with `POST /api/auth/refresh`. Using a separate client prevents the refresh call from waiting on its own promise.

The [refresh controller](../../server/src/controllers/auth.ts) returns a response body shaped like this.

```json
{
  "success": true,
  "data": {
    "accessToken": "<new access token>",
    "user": { "id": "123", "name": "Sam", "email": "sam@example.com" }
  }
}
```

Axios wraps the response body in its own `data` property. After `const { data } = await refreshClient.post(...)`, the variable `data` holds the entire JSON body. The token is therefore at `data.data?.accessToken`. Reading `data.accessToken` would miss it.

The helper returns `Promise<void>` because it saves the token in Redux before resolving. The waiting requests only need to know when that update is complete. The `finally` block clears the shared promise on both success and failure so a future request can refresh again.

## What happens when something fails?

- **Refresh returns `401`.** The interceptor logs the user out once. Each waiting request receives the refresh error.
- **Refresh encounters a network error, a server error or a missing token in a successful response.** Waiting requests reject. The interceptor leaves the current login state intact.
- **A retried request fails.** Its error goes to its own caller. The retry runs outside the refresh helper’s `try/catch`, so its failure cannot trigger the helper’s logout logic or cancel the other retries.

Page-load session restoration is a separate flow. [useAuth](../../client/src/hooks/useAuth.ts) calls `authApi.refresh()` directly and dispatches `logout()` if restoration fails.

## Verify in browser DevTools

1. Sign in, open the Network panel and let the access token expire while the refresh cookie remains valid.
2. Trigger a protected action once. Look for the original `401`, a successful refresh and a successful retry of the original request.
3. Trigger several protected requests together after the next expiry. Requests whose `401` responses overlap the same pending refresh should share one refresh call.
4. Try an incorrect password on the login page. The login request should return `422` without starting a refresh.
