import { Types } from "mongoose";

export type Url = {
  _id: Types.ObjectId;
  originalUrl: string;
  shortCode: string;
  userId: Types.ObjectId;
  clicks: number;
  updatedAt: Date;
  createdAt: Date;
};
