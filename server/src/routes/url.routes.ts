import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  createUrlController,
  deleteUrlController,
  getUrlsController,
} from "../controllers/url";
import { createUrlSchema } from "../validations/url.validation";
import { validate } from "../middlewares/validate.middleware";

const router = Router();

router.post(
  "/",
  validate(createUrlSchema),
  authMiddleware,
  createUrlController,
);
router.get("/", authMiddleware, getUrlsController);
router.delete("/:urlId", authMiddleware, deleteUrlController);

export default router;
