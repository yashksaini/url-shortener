# Understanding the Axios Refresh Token Queue

## The problem the queue solves

An access token is usually short-lived. When it expires, the backend may respond to API requests with:

```http
401 Unauthorized
```

A frontend application can use a refresh token to request a new access token, then retry the failed API request.

The tricky part is that several API requests can fail at almost the same time.

For example, when a page loads, it might request:

```text
GET /api/users
GET /api/products
GET /api/orders
```

If the access token has expired, all three requests may receive `401`.

Without coordination, each failed request might try to refresh the token. That can create multiple refresh calls at once.

This is especially problematic when the backend rotates refresh tokens: one refresh call may invalidate the old refresh token, causing the other simultaneous refresh calls to fail.

## The basic idea

The queue makes sure that:

1. Only the first failed request starts the refresh operation.
2. Other failed requests wait in a queue.
3. When refresh succeeds, all waiting requests retry with the new access token.
4. When refresh fails, all waiting requests reject with the refresh error.

Think of it like one person renewing a shared pass while everyone else waits. Once the new pass is ready, everyone can continue.

## Without a queue

Imagine three requests fail at nearly the same time:

```text
Users request    -> 401 -> refresh request
Products request -> 401 -> refresh request
Orders request   -> 401 -> refresh request
```

There may now be three refresh calls running simultaneously.

Possible result:

- The first refresh succeeds and rotates the refresh token.
- The other refresh calls still use the old refresh token.
- The backend rejects those calls.
- Requests may fail even though one refresh succeeded.

## With a queue

The same situation is coordinated:

```text
Users request    -> 401 -> starts refresh
Products request -> 401 -> waits in queue
Orders request   -> 401 -> waits in queue

                    |
                    v
             One refresh call
                    |
             New access token
                    |
          +---------+---------+
          |         |         |
        Users    Products   Orders
        retry     retry      retry
```

Only one refresh call is made. The waiting requests reuse its result.

## The two important variables

```typescript
let isRefreshing = false;

let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];
```

### `isRefreshing`

This flag tells the interceptor whether a refresh operation is already running.

- `false`: no refresh is running, so this request can start one.
- `true`: a refresh is already running, so this request should wait.

### `failedQueue`

This array stores requests that need to wait for the refresh operation.

Each queue item contains:

- `resolve`: what to do when a new access token is available.
- `reject`: what to do if refreshing fails.

The queue does not store the full request itself. The promise callbacks close over the original request.

## Step 1: Add requests to the queue

```typescript
if (isRefreshing) {
  return new Promise((resolve, reject) => {
    failedQueue.push({
      resolve: (token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;

        resolve(axiosClient(originalRequest));
      },
      reject,
    });
  });
}
```

Read this as:

> If another request is already refreshing the token, don't start another refresh. Wait until that refresh finishes.

When the queued promise is resolved with a token:

1. Set the new token on the original request.
2. Retry that request using Axios.
3. Resolve the waiting promise with the retry result.

If refresh fails, the queue item's `reject` callback rejects the waiting promise.

## Step 2: Process the queue

```typescript
const processQueue = (
  error: unknown,
  token: string | null = null,
) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });

  failedQueue = [];
};
```

This function wakes up every waiting request.

### When refresh succeeds

```typescript
processQueue(null, newAccessToken);
```

There is no error, so each queued request receives the new token and retries.

### When refresh fails

```typescript
processQueue(refreshError, null);
```

Each queued request is rejected with the refresh error. They won't retry with an invalid or missing token.

Finally, the queue is cleared so old callbacks are not kept around.

## Step 3: Start only one refresh operation

The response interceptor uses the flag:

```typescript
if (isRefreshing) {
  // Put this failed request in the queue.
  return waitForRefresh();
}

isRefreshing = true;

try {
  // Make one refresh request.
} finally {
  isRefreshing = false;
}
```

The first request sets `isRefreshing` to `true`. Requests that arrive while it is true wait in the queue instead of starting another refresh.

The `finally` block resets the flag whether refresh succeeds or fails.

## Putting the flow together

Here is the simplified logic:

```typescript
if (requestFailedWith401) {
  if (isRefreshing) {
    // Wait for the refresh already in progress.
    return addRequestToQueue();
  }

  // This request is responsible for refreshing.
  isRefreshing = true;

  try {
    const newAccessToken = await refreshAccessToken();

    // Save the token for future requests.
    store.dispatch(setAccessToken(newAccessToken));

    // Retry requests that were waiting.
    processQueue(null, newAccessToken);

    // Retry the request that started the refresh.
    return retryOriginalRequest(newAccessToken);
  } catch (error) {
    // Reject all waiting requests.
    processQueue(error, null);

    // The session can no longer be refreshed.
    store.dispatch(logout());

    throw error;
  } finally {
    isRefreshing = false;
  }
}
```

This is pseudocode to explain the flow; use your actual Axios interceptor and response shape in the application.

## Why use a separate Axios client for refresh?

The refresh request should generally use a separate Axios instance:

```typescript
const refreshClient = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true,
});
```

The main Axios client has the response interceptor that reacts to `401` responses. If the refresh request used that same client, its own `401` could trigger another refresh attempt.

A separate client avoids that interceptor recursion.

## What happens if you remove the queue?

| Situation | Without a queue | With a queue |
|---|---|---|
| Several requests receive `401` | They may all refresh | One refresh; others wait |
| Refresh-token rotation | Concurrent calls can conflict | Waiting requests reuse one result |
| Refresh succeeds | Some requests may still fail | Waiting requests retry |
| Refresh fails | Multiple refresh failures may occur | Waiting requests receive the same failure |

The queue is most useful when an application makes concurrent API requests and the backend rotates refresh tokens.

## Important implementation notes

- Mark a request as retried (for example, with `_retry`) so a retried request does not loop forever on another `401`.
- Do not try to refresh again when the failed request is itself the refresh endpoint.
- Make sure the refresh endpoint's response is read using the actual shape returned by your backend.
- Keep the refresh token in a secure, `HttpOnly`, `Secure` cookie when that matches your backend's authentication design.
- On refresh failure, reject queued requests and clear the user's authenticated state.
- This in-memory queue coordinates requests within one JavaScript runtime (for example, one browser tab). It does not coordinate multiple tabs.

## Quick recap

The queue is not a queue of API calls waiting to be sent for the first time. These requests have already been sent and failed with `401`.

It is a queue of requests waiting for a new access token so they can be retried.

**One refresh request → one new access token → all waiting requests retry.**
