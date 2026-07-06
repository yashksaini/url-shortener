# Morgan Logger

## What is Morgan?

Morgan is an Express middleware that automatically logs every HTTP request reaching the server.

Example:

```text
GET /api/url 200 12ms
POST /api/auth/login 201 25ms
DELETE /api/url/123 204 8ms
```

---

## Why Use Morgan?

Without Morgan:

```text
❌ No visibility into requests
❌ Difficult to debug API issues
❌ Hard to track failed requests
❌ No performance insights
```

With Morgan:

```text
✅ See every incoming request
✅ Track response status codes
✅ Measure response times
✅ Debug frontend/backend issues faster
```

---

## Common Use Cases

### 1. Debugging API Calls

Request:

```http
POST /api/url
```

Log:

```text
POST /api/url 201 23ms
```

Confirms that the request reached the server and succeeded.

---

### 2. Finding Broken Routes

Log:

```text
DELETE /api/url 404 3ms
```

Helps identify incorrect API endpoints.

---

### 3. Monitoring Performance

Log:

```text
GET /api/url 200 2500ms
```

Shows slow endpoints that may need optimization.

---

### 4. Detecting Suspicious Activity

Log:

```text
POST /api/auth/login 401
POST /api/auth/login 401
POST /api/auth/login 401
```

Can indicate repeated failed login attempts.

---

## Morgan vs Winston

### Morgan

Logs HTTP requests.

Example:

```text
GET /api/url 200 15ms
POST /api/auth/login 201 30ms
```

Answers:

```text
What requests hit my server?
```

---

### Winston

Logs application events.

Example:

```text
User Logged In
URL Created
Database Connection Failed
```

Answers:

```text
What happened inside my application?
```

---

## Summary

Morgan helps monitor and debug incoming HTTP requests by logging:

- Request Method
- Request URL
- Response Status
- Response Time

It is commonly used alongside Winston in production applications.
