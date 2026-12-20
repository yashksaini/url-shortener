import { Request, Response } from "express";
import { UrlModel } from "../schemas/url.schema";
import { createShortUrl } from "../services/url.service";
import { catchAsync } from "../utils/catchAsync";
import { AppError } from "../utils/ApiError";
import { Types } from "mongoose";
import { logger } from "../utils/logger";

export const createUrlController = catchAsync(
  async (req: Request, res: Response) => {
    const { originalUrl } = req.body;
    const { userId } = (req as any).user;

    const newUrl = await createShortUrl({ originalUrl, userId });
    logger.info(`URL created: ${originalUrl} by user: ${userId}`);
    res.status(201).json({
      message: "URL created successfully",
      success: true,
      data: {
        url: newUrl,
      },
    });
  },
);

export const getUrlsController = catchAsync(
  async (req: Request, res: Response) => {
    const { userId } = (req as any).user;
    // `aggregate()` → No auto-casting. Convert to `ObjectId` manually using `new Types.ObjectId(userId)` to match the `userId` field in the database.
    const urls = await UrlModel.aggregate([
      { $match: { userId: new Types.ObjectId(userId) } },
      {
        $project: {
          id: "$_id",
          _id: 0,
          originalUrl: 1,
          shortCode: 1,
          clicks: 1,
          updatedAt: 1,
          createdAt: 1,
        },
      },
    ]);
    logger.info(`Fetched ${urls.length} URLs for user: ${userId}`);
    res.status(200).json({
      message: "URLs fetched successfully",
      data: {
        urls,
      },
    });
  },
);

export const deleteUrlController = catchAsync(
  async (req: Request, res: Response) => {
    const { urlId } = req.params;
    const { userId } = (req as any).user;

    const deletedUrl = await UrlModel.findOneAndDelete({
      _id: urlId,
      userId,
    });

    if (!deletedUrl) {
      throw new AppError("URL not found", 404);
    }
    logger.info(`URL deleted: ${deletedUrl.originalUrl} by user: ${userId}`);

    res.status(200).json({
      message: "URL deleted successfully",
      success: true,
    });
  },
);

export const redirectUrlController = catchAsync(
  async (req: Request, res: Response) => {
    const { shortCode } = req.params;

    const url = await UrlModel.findOne({ shortCode }).lean();
    if (!url) {
      throw new AppError("URL not found", 404);
    }

    url.clicks = (url.clicks || 0) + 1;
    await UrlModel.updateOne({ _id: url._id }, { clicks: url.clicks });
    logger.info(
      `Redirecting to: ${url.originalUrl} for shortCode: ${shortCode}`,
    );

    res.redirect(url.originalUrl);
  },
);
