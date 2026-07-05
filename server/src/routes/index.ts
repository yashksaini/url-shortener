import { Router } from "express";
import authRoutes from "./auth.routes";
import urlRoutes from "./url.routes";
import { generalApiRateLimit } from "../middlewares/ratelimit.middleware";
const router = Router();
router.use(generalApiRateLimit);

router.use("/auth", authRoutes);
router.use("/url", urlRoutes);

export default router;
