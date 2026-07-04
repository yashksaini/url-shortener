# Zod Validation Middleware (v3)

## Step 1: Create Schema

`validations/auth.validation.ts`

```ts
import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must be at least 3 characters long")
  email: z.email("Invalid email format").trim(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long")
});
```

---

## Step 2: Create Validate Middleware

`middlewares/validate.middleware.ts`

```ts
import { Request, Response, NextFunction } from "express";
import { AnyZodObject } from "zod";
import { AppError } from "../utils/AppError";

export const validate =
  (schema: AnyZodObject) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(
        new AppError(
          result.error.errors[0]?.message || "Validation Error",
          400,
        ),
      );
    }

    req.body = result.data;

    next();
  };
```

---

## Step 3: Add Middleware to Route

`routes/auth.routes.ts`

```ts
import { Router } from "express";

import { registerController } from "../controllers/auth.controller";
import { validate } from "../middlewares/validate.middleware";
import { registerSchema } from "../validations/auth.validation";

const router = Router();

router.post("/register", validate(registerSchema), registerController);

export default router;
```

---

## Request Flow

```text
POST /register
        ↓
validate(registerSchema)
        ↓
safeParse(req.body)
        ↓
❌ Invalid → AppError
        ↓
✅ Valid
        ↓
registerController
        ↓
registerService
```

---

## Example Request

```json
{
  "name": "Yash",
  "email": "yash@gmail.com",
  "password": "123456"
}
```

---

## Example Error Response

```json
{
  "success": false,
  "message": "Password must be at least 6 characters"
}
```

---

## Why `req.body = result.data`?

Because Zod returns the validated/sanitized data.

```ts
req.body = result.data;
```

Now controllers and services can trust the incoming data and don't need checks like:

```ts
if (!email || !password) {
}
```

or

```ts
if (password.length < 6) {
}
```

Those validations belong in Zod.
