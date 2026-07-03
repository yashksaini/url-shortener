import { Request, Response } from "express";
import { UrlModel } from "../schemas/url.shema";
import { nanoid } from "nanoid/non-secure";
import { normalizeUrl, validateUrl } from "../utils/validateUrl";

export const createUrlController = async (req: Request, res: Response) => {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl) {
      return res.status(400).json({
        message: "Original URL is required",
      });
    }
    if (!validateUrl(originalUrl)) {
      return res.status(400).json({
        message: "Invalid URL format",
      });
    }
    const { userId } = (req as any).user;
    const trimmedUrl = normalizeUrl(originalUrl.trim());
    const shortCode = nanoid(8); // Generate a random short URL
    const existingUrl = await UrlModel.findOne({
      originalUrl: trimmedUrl,
      userId,
    });
    if (existingUrl) {
      return res.status(409).json({
        message: "URL already exists",
      });
    }
    const newUrl = new UrlModel({
      originalUrl: trimmedUrl,
      shortCode,
      userId,
    });
    await newUrl.save();
    res.status(201).json({
      message: "URL created successfully",
      success: true,
    });
  } catch (error: any) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }
    console.error("Error creating URL:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getUrlsController = async (req: Request, res: Response) => {
  try {
    const { userId } = (req as any).user;
    const urls = await UrlModel.find(
      { userId },
      {
        _id: 1,
        originalUrl: 1,
        shortCode: 1,
        clicks: 1,
        updatedAt: 1,
        createdAt: 1,
      },
    ).lean();
    res.status(200).json({
      message: "URLs fetched successfully",
      data: {
        urls,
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

export const deleteUrlController = async (req: Request, res: Response) => {
  try {
    const { urlId } = req.params;
    const { userId } = (req as any).user;
    const deletedUrl = await UrlModel.findOneAndDelete({ _id: urlId, userId });
    if (!deletedUrl) {
      return res.status(404).json({
        message: "URL not found",
      });
    }
    res.status(200).json({
      message: "URL deleted successfully",
      success: true,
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

export const redirectUrlController = async (req: Request, res: Response) => {
  try {
    const { shortCode } = req.params;
    const url = await UrlModel.findOne({ shortCode }).lean();
    if (!url) {
      return res.status(404).json({
        message: "URL not found",
      });
    }
    url.clicks = (url.clicks || 0) + 1;
    await UrlModel.updateOne({ _id: url._id }, { clicks: url.clicks });
    res.redirect(url.originalUrl);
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
