# MERN JWT Authentication — Implementation Notes

## 1. Why we changed the authentication flow

A JWT is a **bearer token**: anyone who possesses a valid token can use it until it expires or its session is revoked. A JWT alone does not identify a particular browser.

We therefore use two tokens with different responsibilities:

- **Access token:** short-lived (for example, 10 minutes), held in Redux memory and sent in the `Authorization` header.
- **Refresh token:** longer-lived (for example, 7 days), stored in an `HttpOnly` cookie. JavaScript cannot read it; the browser sends it automatically when cookie rules allow.

A MongoDB session record lets the server revoke a session and check that it is still active. This also means a copied access token is rejected after its associated session is revoked.

## 2. Where each item is stored

| Item                                  | Location                  | Purpose                                         |
| ------------------------------------- | ------------------------- | ----------------------------------------------- |
| Access token                          | Redux memory              | Authorize API requests                          |
| Refresh token                         | `HttpOnly` browser cookie | Obtain a new access token                       |
| Refresh-token hash and session status | MongoDB session document  | Validate, rotate, and revoke sessions           |
| User password                         | MongoDB as bcrypt hash    | Verify login without storing plaintext password |

Do not store access or refresh tokens in `localStorage`.

## 3. Backend setup

### 3.1 Environment secrets

Use separate secrets and fail application startup if either is missing. Do not use a hard-coded fallback.

```env
JWT_ACCESS_SECRET=your-long-random-access-secret
JWT_REFRESH_SECRET=your-long-random-refresh-secret
```

### 3.2 Token contents and lifetimes

Issue separate tokens with distinct types and lifetimes. Include the user and session identifiers.

```ts
const accessToken = jwt.sign(
  { userId, sessionId, type: "access" },
  process.env.JWT_ACCESS_SECRET!,
  { expiresIn: "10m" },
);

const refreshToken = jwt.sign(
  { userId, sessionId, type: "refresh" },
  process.env.JWT_REFRESH_SECRET!,
  { expiresIn: "7d" },
);
```

Verify each token with its matching secret and reject the wrong `type`.

### 3.3 Store a server-side session

For each successful registration or login:

1. Create a unique session ID.
2. Generate access and refresh tokens.
3. Hash the refresh token with SHA-256.
4. Store the hash, user ID, expiry, and revocation status in MongoDB.
5. Return the access token and safe user details; set the refresh token as a cookie.

Store only the refresh-token hash, not the raw refresh token. Check `expiresAt` in queries; MongoDB TTL cleanup is asynchronous.

### 3.4 Set the refresh cookie

```ts
res.cookie("refreshToken", refreshToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/auth",
});
```

Cookie settings depend on deployment:

- Local HTTP development: `secure: false`.
- Same-site frontend/backend: `sameSite: "lax"` or an appropriate stricter policy.
- Truly cross-site frontend/backend: usually `sameSite: "none"` and `secure: true`, requiring HTTPS.
- `HttpOnly` prevents JavaScript from reading the cookie; it does not by itself prevent CSRF.

### 3.5 Middleware validation

For protected routes:

1. Read the access token from `Authorization: Bearer <token>`.
2. Verify its signature, expiry, and `type`.
3. Read `userId` and `sessionId` from its claims.
4. Check MongoDB for that active, unexpired, non-revoked session.
5. Attach the authenticated user/session to the request.

The database check enables server-side session revocation.

### 3.6 Refresh endpoint

When `/api/auth/refresh` is called:

1. Read the refresh token from the cookie.
2. Verify its signature, expiry, and `type`.
3. Find the matching active session using the token hash.
4. Atomically replace the stored hash with the hash of a newly generated refresh token.
5. Set the new refresh cookie and return a new access token (and user details if the frontend expects them).

Use an atomic compare-and-swap update so the same refresh token cannot successfully rotate twice. Coordinate refreshes across tabs to avoid legitimate concurrent requests racing. Define a deliberate reuse-detection and recovery policy.

## 4. Frontend setup

### 4.1 Axios clients

Send credentials so the browser can attach the refresh cookie. The access token is added to ordinary API requests from Redux.

```ts
export const axiosClient = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true,
});

axiosClient.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
```

Use a separate refresh client or exclude `/api/auth/refresh` from the normal 401 refresh interceptor, so a failed refresh does not recursively trigger another refresh.

### 4.2 Save login state correctly

Dispatch each Redux action separately:

```ts
dispatch(
  setUser({
    id: user.id,
    name: user.name,
    email: user.email,
  }),
);

dispatch(setAccessToken(accessToken));
```

A single Redux `dispatch()` accepts one action, not multiple actions.

### 4.3 Restore authentication after reload

Redux memory resets on page reload. This is expected. Do **not** interpret a missing in-memory access token as proof that the user is logged out.

At application startup, call the refresh endpoint. If successful, save the new access token and user in Redux. If refresh fails, clear the in-memory authentication state.

```ts
useEffect(() => {
  let active = true;

  const restoreAuth = async () => {
    try {
      const { data } = await authApi.refresh();

      if (!active) return;

      dispatch(setAccessToken(data.accessToken));
      dispatch(setUser(data.user));
    } catch {
      if (active) dispatch(logout());
    }
  };

  restoreAuth();

  return () => {
    active = false;
  };
}, [dispatch]);
```

This example assumes the refresh response is `{ accessToken, user }`. If the endpoint returns only `accessToken`, call `/me` after refresh to fetch the user.

Mount the initialization hook once near the application root. In React Strict Mode, development effects may run more than once; use shared initialization/refresh coordination where needed.

## 5. Request and refresh lifecycle

1. Login/register creates a server-side session, returns an access token, and sets the refresh cookie.
2. Axios sends the access token in the Authorization header.
3. Backend verifies the token and checks the active MongoDB session.
4. When the access token expires, the API returns 403.
5. The frontend calls `/api/auth/refresh`; the browser sends the HttpOnly cookie.
6. Backend validates and rotates the refresh token, then returns a new access token.
7. Frontend updates Redux and retries the original request.
8. On reload, the same refresh flow restores the in-memory access token.

For concurrent API requests, use a single-refresh queue in the Axios interceptor so several 403 responses do not all rotate the same refresh token at once. A queue in one JavaScript runtime does not coordinate separate browser tabs.

## 6. Logout and revocation

- **Logout this session:** mark its MongoDB session as revoked and clear the refresh cookie; clear Redux state.
- **Logout all devices:** revoke all active sessions belonging to the user.
- Check session status on protected requests so revoked sessions stop working even if an access JWT has not expired yet.

## 7. Configuration checklist

- [ ] `cookie-parser` is installed and registered before routes.
- [ ] CORS uses the exact frontend origin and `credentials: true`; do not combine credentials with `origin: "*"`.
- [ ] Axios uses `withCredentials: true` for login and refresh requests.
- [ ] Cookie `path`, `sameSite`, `secure`, domain, and HTTPS settings match the deployment.
- [ ] Cookie-authenticated endpoints have appropriate CSRF protection.
- [ ] Access and refresh secrets are separate, strong, and supplied through environment variables.
- [ ] Refresh endpoint validates token type and session, rotates the token hash atomically, and sets the replacement cookie.
- [ ] Frontend restores authentication before rendering routes that require a logged-in user.
- [ ] No tokens are logged or stored in `localStorage`.

## 8. Key security point

JWT signature verification proves that a token was issued by the server and has not been altered. It does **not** bind the token to a browser. The server-side session record provides revocation and session control, but a stolen, still-valid bearer token can be used until it expires or the session is revoked. Use HTTPS, protect against XSS/CSRF, and consider stronger sender-constrained authentication if browser binding is a requirement.
