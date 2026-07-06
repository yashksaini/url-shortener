# Winston Logger

## What is Winston?

Winston is a logging library for Node.js applications. It helps record application events, warnings, and errors in a structured way.

Instead of using `console.log()`, Winston provides:

- Log levels
- Log formatting
- File logging
- Multiple transports
- Production-ready logging

---

# Installation

```bash
npm install winston
```

---

# Basic Logger Setup

```ts
import winston from "winston";

export const logger = winston.createLogger({
  level: "info",

  format: winston.format.combine(
    winston.format.timestamp({
      format: "YYYY-MM-DD HH:mm:ss",
    }),
    winston.format.json(),
  ),

  transports: [
    new winston.transports.File({
      filename: "logs/app.log",
    }),
  ],
});
```

---

# Log Levels

Winston supports multiple log levels.

```ts
logger.info("User logged in");
logger.warn("Invalid password attempt");
logger.error("Database connection failed");
```

### Info

Used for normal application events.

Examples:

```ts
logger.info("Server started");
logger.info("User registered");
logger.info("URL created");
```

### Warn

Used for unusual situations that do not crash the application.

Examples:

```ts
logger.warn("Invalid login attempt");
logger.warn("Rate limit exceeded");
logger.warn("URL not found");
```

### Error

Used when something fails.

Examples:

```ts
logger.error("Database connection failed");
logger.error("JWT verification failed");
logger.error("Unhandled exception");
```

---

# Logging Objects

Instead of logging plain strings:

```ts
logger.info("User logged in");
```

Log structured data:

```ts
logger.info({
  event: "USER_LOGIN",
  userId: user._id,
});
```

Example Output:

```json
{
  "event": "USER_LOGIN",
  "userId": "123"
}
```

Structured logs are easier to search and analyze.

---

# Separate Error Logs

Store errors in a dedicated file.

```ts
transports: [
  new winston.transports.File({
    filename: "logs/app.log",
  }),

  new winston.transports.File({
    filename: "logs/error.log",
    level: "error",
  }),
];
```

Result:

```text
logs/
├── app.log
├── error.log
```

### app.log

Contains:

- info
- warn
- error

### error.log

Contains:

- error only

---

# Logging in Services

Example:

```ts
logger.info({
  event: "USER_REGISTERED",
  userId: user._id,
});
```

```ts
logger.info({
  event: "URL_CREATED",
  shortCode: url.shortCode,
});
```

```ts
logger.warn({
  event: "INVALID_LOGIN",
  email,
});
```

---

# Logging in Global Error Handler

```ts
logger.error({
  message: err.message,
  stack: err.stack,
  route: req.originalUrl,
  method: req.method,
});
```

Benefits:

- Track failures
- Debug production issues
- Identify error locations

---

# Winston vs Morgan

### Morgan

Used for HTTP request logging.

Example:

```text
GET /api/url 200 15ms
POST /api/auth/login 200 30ms
```

### Winston

Used for application and business logging.

Example:

```ts
logger.info("User logged in");
logger.error("Database connection failed");
```

### Recommended Setup

```text
Morgan  → HTTP Requests

Winston → Business Events

Winston → Error Tracking
```

---

# Folder Structure

```text
src/
├── utils/
│   └── logger.ts

logs/
├── app.log
├── error.log
```

---

# Summary

Winston is a production-ready logging library that helps:

- Track application events
- Monitor errors
- Store logs in files
- Improve debugging
- Separate business logs from request logs

Use Morgan for HTTP requests and Winston for business and error logging.
