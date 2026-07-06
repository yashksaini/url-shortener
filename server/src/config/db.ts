import mongoose from "mongoose";
import { logger } from "../utils/logger";

export const connectDB = async () => {
  try {
    const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_CLUSTER}/${process.env.DB_NAME}?retryWrites=true&w=majority&appName=mern-projects`;

    await mongoose.connect(uri);
    logger.info(`✅ MongoDB Connected: ${process.env.DB_NAME}`);
  } catch (error) {
    logger.error("❌ MongoDB Connection Failed");
    logger.error(error);
    process.exit(1);
  }
};
