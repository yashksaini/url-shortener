import { Router } from "express";
import {
  getUserController,
  loginController,
  registerController,
} from "../controllers/auth";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/register", registerController);
router.post("/login", loginController);

router.get("/me", authMiddleware, getUserController);

export default router;
