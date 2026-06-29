import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "my_jwt_secret_key";

export const generateToken = (userId: string) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
};
