import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createUrlController,
  deleteUrlController,
  getUrlsController,
} from "../controllers/url";

const router = Router();

router.post("/", authMiddleware, createUrlController);
router.get("/", authMiddleware, getUrlsController);
router.delete("/:urlId", authMiddleware, deleteUrlController);

export default router;
