import { Router } from "express";
import {
  loginController,
  logoutController,
  refreshTokenController,
  registerController,
} from "../controllers/auth";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { loginSchema, registerSchema } from "../validations/auth.validation";
import {
  loginRateLimit,
  registerRateLimit,
} from "../middlewares/ratelimit.middleware";

const router = Router();

router.post(
  "/register",
  registerRateLimit,
  validate(registerSchema),
  registerController,
);
router.post("/login", loginRateLimit, validate(loginSchema), loginController);
router.post("/refresh", refreshTokenController);
router.post("/logout", authMiddleware, logoutController);

export default router;
