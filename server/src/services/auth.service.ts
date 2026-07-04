import { UserModel } from "../schemas/users.schema";
import bcrypt from "bcrypt";
import { AppError } from "../utils/ApiError";

export const registerUser = async (userData: {
  name: string;
  email: string;
  password: string;
}) => {
  const { name, email, password } = userData;
  if (!name || !email || !password) {
    throw new AppError("Name, email and password are required", 400);
  }

  if (password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const user = await UserModel.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
    });
    return {
      id: user._id,
      name: user.name,
      email: user.email,
    };
  } catch (error: any) {
    if (error.code === 11000) {
      throw new AppError(
        "User already exists with this email, please login",
        409,
      );
    }
    throw new AppError("Failed to register user", 500);
  }
};

export const loginUser = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await UserModel.findOne({ email }).lean();
  if (!user) {
    throw new AppError("No user found with this email, please register", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError("Incorrect password, please try again", 401);
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
};
