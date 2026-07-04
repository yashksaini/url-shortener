import { ZodObject } from "zod";
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/ApiError";

export const validate =
  (schema: ZodObject<any>) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        new AppError(
          result.error.issues[0]?.message || "Validation error",
          400,
        ),
      );
    }
    req.body = result.data;
    next();
  };
