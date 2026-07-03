import { Request, Response } from "express";
import { UserModel } from "../schemas/users.shema";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt";

export const registerController = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    // validate fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }
    const existingUser = await UserModel.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists with this email, please login",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await UserModel.create({
      name,
      email,
      password: hashedPassword,
    });
    const { password: _, ...safeUser } = user.toObject();
    const token = generateToken(user._id.toString());
    res.status(201).json({
      message: "User registered successfully",
      data: {
        user: safeUser,
        token: token,
      },
    });
  } catch (error: any) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const loginController = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }
    const user = await UserModel.findOne({ email }).lean();
    if (!user) {
      return res.status(401).json({
        message: "No user found with this email, please register",
      });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Incorrect password, please try again",
      });
    }
    const { password: _, ...safeUser } = user;
    const token = generateToken(user._id.toString());
    res.status(200).json({
      message: "Login successful",
      data: {
        user: safeUser,
        token: token,
      },
    });
  } catch (error: any) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getUserController = async (req: Request, res: Response) => {
  try {
    const { userId } = (req as any).user;
    // Fetch user with current workspace details
    const user = await UserModel.findById(userId)
      .select("_id name email")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "User found",
      data: {
        user: user,
      },
    });
  } catch (error: any) {
    const statusCode = error?.statusCode || 500;

    return res.status(statusCode).json({
      message: error?.message || "Internal server error",
    });
  }
};
