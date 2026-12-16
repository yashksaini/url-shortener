import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";

interface AuthPayload {
  userId: string;
  sessionId: string;
}

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(403).json({
      success: false,
      message: "Authentication required",
    });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(403).json({
      success: false,
      message: "Access token missing",
    });
  }

  try {
    const decoded = verifyAccessToken(token);
    console.log("Decoded token:", decoded);

    (req as Request & { user: AuthPayload }).user = {
      userId: decoded.userId,
      sessionId: decoded.sessionId,
    };

    next();
  } catch {
    return res.status(403).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};
