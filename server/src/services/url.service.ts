import { nanoid } from "nanoid";
import { UrlModel } from "../schemas/url.schema";
import { AppError } from "../utils/ApiError";
import { normalizeUrl, validateUrl } from "../utils/validateUrl";

export const createShortUrl = async ({
  originalUrl,
  userId,
}: {
  originalUrl: string;
  userId: string;
}) => {
  if (!originalUrl) {
    throw new AppError("Original URL is required", 400);
  }
  if (!validateUrl(originalUrl)) {
    throw new AppError("Invalid URL format", 400);
  }
  const trimmedUrl = normalizeUrl(originalUrl.trim());

  const existingUrl = await UrlModel.findOne({
    originalUrl: trimmedUrl,
    userId,
  });

  if (existingUrl) {
    throw new AppError("URL already exists", 409);
  }

  const shortCode = nanoid(8); // Generate a random short URL
  const newUrl = await UrlModel.create({
    originalUrl: trimmedUrl,
    shortCode,
    userId,
  });

  return {
    id: newUrl._id,
    originalUrl: newUrl.originalUrl,
    shortCode: newUrl.shortCode,
  };
};
