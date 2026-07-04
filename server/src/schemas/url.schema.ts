import { model, Schema } from "mongoose";
import { Url } from "../types/url";

const urlSchema = new Schema<Url>(
  {
    originalUrl: { type: String, required: true },
    shortCode: { type: String, required: true },
    clicks: { type: Number, default: 0 },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  },
);

export const UrlModel = model<Url>("Url", urlSchema);
