import { Router } from "express";
import {
  getUserController,
  loginController,
  registerController,
} from "../controllers/auth";
import { authMiddleware } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { loginSchema, registerSchema } from "../validations/auth.validation";

const router = Router();

router.post("/register", validate(registerSchema), registerController);
router.post("/login", validate(loginSchema), loginController);

router.get("/me", authMiddleware, getUserController);

export default router;
