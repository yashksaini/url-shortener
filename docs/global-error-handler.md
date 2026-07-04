# Express Global Error Handling Flow

## Goal

Avoid writing `try/catch` blocks in every controller and handle all errors from a single place.

---

# Architecture

```text
Request
   ↓
Controller
   ↓
Business Logic
   ↓
Throw Error
   ↓
catchAsync
   ↓
next(error)
   ↓
Global Error Middleware
   ↓
Response
```

---

# Core Components

## 1. AppError

A custom error class used to create operational errors with a message and HTTP status code.

Examples:

- User not found → 404
- Invalid credentials → 401
- Validation failed → 400
- Forbidden action → 403

Purpose:

- Standardize errors across the application.
- Attach HTTP status codes to errors.

---

## 2. catchAsync

A wrapper around async controllers.

Purpose:

- Automatically catches rejected promises.
- Passes errors to Express using `next(error)`.
- Eliminates repetitive `try/catch` blocks.

Every async controller should be wrapped with `catchAsync`.

---

## 3. Global Error Middleware

A middleware registered at the end of the application.

Responsibilities:

- Receive all errors from controllers and middleware.
- Convert errors into consistent API responses.
- Handle application-specific errors.
- Handle database errors.
- Handle unexpected server errors.

All error responses should originate from this middleware.

---

# Controller Rules

Controllers should:

- Validate incoming data.
- Execute business logic.
- Return successful responses.
- Throw errors when something goes wrong.

Controllers should NOT:

- Contain large `try/catch` blocks.
- Handle database errors manually.
- Send error responses directly.

Instead of returning error responses, throw an error and let the global middleware handle it.

---

# Error Types

## Validation Errors

Examples:

- Missing required fields
- Invalid email format
- Password too short

Response:

```json
{
  "success": false,
  "message": "Validation message"
}
```

---

## Authentication Errors

Examples:

- Invalid credentials
- Missing token
- Expired token

Response:

```json
{
  "success": false,
  "message": "Authentication failed"
}
```

---

## Authorization Errors

Examples:

- User lacks permission
- Accessing another user's resource

Response:

```json
{
  "success": false,
  "message": "Access denied"
}
```

---

## Resource Not Found

Examples:

- User not found
- URL not found
- Task not found

Response:

```json
{
  "success": false,
  "message": "Resource not found"
}
```

---

## Database Errors

Examples:

- Duplicate email
- Duplicate short code

Handled centrally by the global error middleware.

Response:

```json
{
  "success": false,
  "message": "Resource already exists"
}
```

---

## Internal Server Errors

Examples:

- Unexpected exceptions
- Third-party service failures
- Unknown runtime errors

Response:

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

---

# Route Handling Flow

## Valid Route

```text
Request
   ↓
Route Found
   ↓
Controller
   ↓
Success Response
```

---

## Error Inside Controller

```text
Request
   ↓
Controller
   ↓
Throw Error
   ↓
catchAsync
   ↓
Global Error Middleware
   ↓
Error Response
```

---

## Route Not Found

```text
Request
   ↓
No Route Match
   ↓
404 Middleware
   ↓
Global Error Middleware
   ↓
404 Response
```

---

# Middleware Order

The order of middleware is critical.

```text
Routes
   ↓
404 Route Handler
   ↓
Global Error Middleware
```

The global error middleware must always be registered last.

---

# Benefits

### Cleaner Controllers

Controllers contain only business logic.

### Consistent Responses

Every error follows the same response structure.

### Centralized Maintenance

Error handling changes happen in one place.

### Better Scalability

As the application grows, error handling remains manageable.

### Easier Debugging

Logging and monitoring can be added to a single middleware.

---

# Recommended Response Format

Success:

```json
{
  "success": true,
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

Using a single error handling pipeline keeps the Express application predictable, maintainable, and production-ready.
