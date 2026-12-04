# Authentication Flow Improvements

## What we fixed

- **Single authentication initialization:** Run `useAuth()` once in a
  shared initializer instead of calling it from both `PublicLayout`
  and `PrivateLayout`.
- **Fewer backend requests:** Route changes no longer trigger another
  authentication check just because a different layout renders.
- **Initialization state:** Track whether the initial auth check has
  completed in Redux. Dispatch the check only while it is not
  initialized, and mark it complete after either success or failure.
- **Simpler layouts:** Public and private layouts only read
  authentication state and handle redirects; they do not initialize
  authentication themselves.

## Result

A single, centralized authentication check reduces unnecessary backend
calls and avoids extra work during redirects between public and private
routes.

> React may still render components more than once in development under
> Strict Mode. The goal here is to prevent those renders or route
> changes from causing duplicate backend requests.
