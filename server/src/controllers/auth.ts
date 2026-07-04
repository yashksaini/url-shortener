import { Request, Response, NextFunction } from "express";
import { UserModel } from "../schemas/users.schema";
import { generateToken } from "../utils/jwt";
import { catchAsync } from "../utils/catchAsync";
import { AppError } from "../utils/ApiError";
import { loginUser, registerUser } from "../services/auth.service";

export const registerController = catchAsync(
  async (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    const user = await registerUser({ name, email, password });
    const token = generateToken(user.id.toString());

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: user,
        token: token,
      },
    });
  },
);

export const loginController = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    const user = await loginUser({ email, password });
    const token = generateToken(user.id.toString());

    res.status(200).json({
      message: "Login successful",
      data: {
        user: user,
        token: token,
      },
    });
  },
);

export const getUserController = catchAsync(
  async (req: Request, res: Response) => {
    const { userId } = (req as any).user;

    const user = await UserModel.findById(userId)
      .select("_id name email")
      .lean();

    if (!user) {
      throw new AppError("User not found", 404);
    }

    res.status(200).json({
      message: "User found",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
    });
  },
);
