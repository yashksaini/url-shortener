import mongoose from "mongoose";
import Session from "../schemas/session.schema";
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from "../utils/jwt";

export const createSession = async (
  userId: string,
  userAgent?: string,
  ipAddress?: string,
) => {
  const sessionId = new mongoose.Types.ObjectId().toString();
  const accessToken = generateAccessToken(userId, sessionId);
  const refreshToken = generateRefreshToken(userId, sessionId);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await Session.create({
    _id: sessionId,
    userId,
    refreshTokenHash: hashToken(refreshToken),
    userAgent,
    ipAddress,
    expiresAt,
    revoked: false,
  });

  return {
    accessToken,
    refreshToken,
  };
};
