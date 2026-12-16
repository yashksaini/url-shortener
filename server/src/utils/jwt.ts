import jwt from "jsonwebtoken";
import crypto from "crypto";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!ACCESS_SECRET || !REFRESH_SECRET) {
  throw new Error("JWT secrets are missing");
}

export const generateAccessToken = (userId: string, sessionId: string) => {
  return jwt.sign({ userId, sessionId, type: "access" }, ACCESS_SECRET, {
    expiresIn: "10m",
  });
};

export const generateRefreshToken = (userId: string, sessionId: string) => {
  return jwt.sign({ userId, sessionId, type: "refresh" }, REFRESH_SECRET, {
    expiresIn: "7d",
  });
};

// Hash the token using SHA-256 because storing raw tokens in the database is a security risk. If the database is compromised, attackers would have access to all valid tokens. By hashing the tokens, even if the database is compromised, the attacker would only have access to the hashed versions, which are useless without the original token.
export const hashToken = (token: string) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const verifyAccessToken = (token: string) => {
  const payload = jwt.verify(token, ACCESS_SECRET);

  if (
    typeof payload === "string" ||
    payload.type !== "access" ||
    typeof payload.userId !== "string" ||
    typeof payload.sessionId !== "string"
  ) {
    throw new Error("Invalid access token");
  }

  return payload;
};

export const verifyRefreshToken = (token: string) => {
  const payload = jwt.verify(token, REFRESH_SECRET);

  if (
    typeof payload === "string" ||
    payload.type !== "refresh" ||
    typeof payload.userId !== "string" ||
    typeof payload.sessionId !== "string"
  ) {
    throw new Error("Invalid refresh token");
  }

  return payload;
};
