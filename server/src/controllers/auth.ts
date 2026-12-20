import { Request, Response, NextFunction } from "express";
import { UserModel } from "../schemas/users.schema";
import { catchAsync } from "../utils/catchAsync";
import { AppError } from "../utils/ApiError";
import { loginUser, registerUser } from "../services/auth.service";
import { logger } from "../utils/logger";
import { createSession } from "../services/session.service";
import {
  generateAccessToken,
  hashToken,
  verifyRefreshToken,
} from "../utils/jwt";
import sessionSchema from "../schemas/session.schema";
import { Types } from "mongoose";

export const registerController = catchAsync(
  async (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    const user = await registerUser({ name, email, password });

    const { accessToken, refreshToken } = await createSession(
      user.id.toString(),
      req.get("user-agent"),
      req.ip,
    );

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/api/auth",
    });

    logger.info(`User registered: ${user.email}`);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user,
        accessToken,
      },
    });
  },
);
export const logoutController = async (req: Request, res: Response) => {
  await sessionSchema.findByIdAndDelete((req as any).user.sessionId);

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth",
  });

  return res.json({
    message: "Logged out successfully",
  });
};
export const loginController = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    const user = await loginUser({ email, password });
    const { accessToken, refreshToken } = await createSession(
      user.id.toString(),
      req.get("user-agent"),
      req.ip,
    );

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/api/auth",
    });

    logger.info(`User logged in: ${user.email}`);

    res.status(200).json({
      message: "Login successful",
      data: {
        user: user,
        accessToken,
      },
    });
  },
);

export const refreshSession = async (refreshToken: string) => {
  // 1. Verify refresh token
  let decoded: ReturnType<typeof verifyRefreshToken>;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  if (!Types.ObjectId.isValid(decoded.sessionId) || !Types.ObjectId.isValid(decoded.userId)) {
    throw new AppError("Invalid refresh token", 401);
  }

  const refreshTokenHash = hashToken(refreshToken);

  // 2. Find valid session in database
  const session = await sessionSchema.findOne({
    _id: new Types.ObjectId(decoded.sessionId),
    userId: new Types.ObjectId(decoded.userId),
    refreshTokenHash: refreshTokenHash,
    revoked: false,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    throw new AppError("Invalid or expired session", 401);
  }

  // 3. Generate new access token
  const accessToken = generateAccessToken(decoded.userId, decoded.sessionId);

  const user = await UserModel.findById(decoded.userId)
    .select("_id name email")
    .lean();

  if (!user) {
    throw new AppError("Invalid session", 401);
  }

  return {
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  };
};

export const refreshTokenController = catchAsync(
  async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        message: "Refresh token missing",
      });
      return;
    }

    // Validate refresh token and create a new access token
    const result = await refreshSession(refreshToken);

    res.status(200).json({
      success: true,
      data: result,
    });
  },
);
