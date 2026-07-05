# Rate Limiting

## Purpose

Protect the API from abuse, brute-force attacks, and excessive requests.

---

## Implementation

```ts
type CreateRateLimiterOptions = {
  windowMs: number;
  max: number;
  message: string;
};

const createRateLimiter = ({
  windowMs,
  max,
  message,
}: CreateRateLimiterOptions) =>
  rateLimit({
    windowMs,
    max,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });

export const generalApiRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests. Please try again later.",
});
```

---

## Usage

Apply globally before routes.

```ts
app.use(generalApiRateLimit);
```

## Custom Rate Limiter

```ts
export const loginRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: "Too many login attempts. Please try again after 15 minutes.",
});

// How to use
router.post("/login", loginRateLimit, validate(loginSchema), loginController);
```

---

## Flow

```text
Request
 ↓
Rate Limiter
 ↓
Allowed?
 ├─ Yes → Route Handler
 └─ No  → 429 Response
```

---

## Response

```json
{
  "success": false,
  "message": "Too many requests. Please try again later."
}
```

---

## Status Code

```http
429 Too Many Requests
```
