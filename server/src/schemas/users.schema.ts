import { model, Schema } from "mongoose";
import { User } from "../types/users";

const userSchema = new Schema<User>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
  },
  {
    timestamps: true,
  },
);

export const UserModel = model<User>("User", userSchema);
