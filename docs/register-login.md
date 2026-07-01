# Register & Login Flow (Full Stack)

This document explains how authentication works in this project (Client + Server).

---

# 1. Overview

We use:

- JWT for authentication
- bcrypt for password hashing
- MongoDB for user storage
- HttpOnly cookie for storing refresh/access token (recommended)

---

# 2. Database Schema (User)

```ts id="user-model"
{
  _id: ObjectId,
  name: string,
  email: string,
  password: string, // hashed
  createdAt: Date,
  updatedAt: Date
}
```

---

# 3. Register Flow

## Client (React)

### Step 1: User fills form

```text id="client-reg-1"
Name
Email
Password
Confirm Password
```

### Step 2: Send request

```ts id="client-reg-2"
axios.post("/api/auth/register", {
  name,
  email,
  password,
});
```

### Step 3: Handle response

```ts id="client-reg-3"
toast.success("Account created");
navigate("/dashboard");
```

---

## Server (Express)

### Route

```ts id="server-reg-route"
router.post("/register", registerUser);
```

---

### Controller

```ts id="server-reg-controller"
POST /register
   ↓
Controller: registerUser
   ↓
Validate request body (name, email, password)
   ↓
Check if user already exists in DB
   ↓
IF exists → return "User already exists"
   ↓
Hash password using bcrypt
   ↓
Create new user in database
   ↓
Generate JWT token (contains userId)
   ↓
Return success response (201)
{
  user:{name,email},
  token,
}
```

---

# 4. Login Flow

## Client (React)

### Step 1: Send credentials

```ts id="client-login-1"
axios.post("/api/auth/login", {
  email,
  password,
});
```

### Step 2: Store response

```ts id="client-login-2"
toast.success("Login successful");
navigate("/dashboard");
```

---

## Server (Express)

### Route

```ts id="server-login-route"
router.post("/login", loginUser);
```

---

### Controller

```ts id="server-login-controller"
POST /login
   ↓
Controller: loginUser
   ↓
Validate request body (email, password)
   ↓
Find user in database by email
   ↓
IF user not found → return "Invalid credentials"
   ↓
Compare entered password with hashed password (bcrypt)
   ↓
IF password mismatch → return "Invalid credentials"
   ↓
Generate JWT token (contains userId)
   ↓
Return success response (login successful)

{
  user:{name,email},
  token,
}

```

---

# 5. Auth Middleware

```ts id="auth-middleware"
This middleware protects routes by ensuring only authenticated users can access them.

It checks for a valid JWT token, verifies it, and attaches the user information to the request object.

If the token is missing or invalid, the request is blocked with an "Unauthorized" response.
```

---

# 6. Protected Route Example

```ts id="protected-route"
router.get("/me", authMiddleware, getUserController);
```

---

# 7. Logout Flow

## Server

```ts id="logout"
res.json({ message: "Logged out" });
```

---

## Client

```ts id="logout-client"
axios.post("/api/auth/logout");
toast.success("Logged out");
navigate("/login");
```

---

# 8. Key Decisions

- bcrypt for password hashing (security)
- JWT for stateless auth
- Separate login/register routes for clarity

---

# 9. CORS

Must be added otherwise frontend requests show cors errors

```ts id="cors-info"
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true, // allow cookies from frontend
  }),
);
```
