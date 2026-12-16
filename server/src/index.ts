import "./config/dotenv";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db";
const app = express();
import routes from "./routes";
import { redirectUrlController } from "./controllers/url";
import { globalErrorHandler } from "./middlewares/error.middleware";
import { AppError } from "./utils/ApiError";
import cookieParser from "cookie-parser";
import {
  fileLoggerMiddleware,
  // loggerMiddleware,
} from "./middlewares/logger.middleware";
import { logger } from "./utils/logger";

// CORS configuration to allow requests from the frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true, // allow cookies from frontend
  }),
);

app.use(cookieParser());
app.use(express.json());
// app.use(loggerMiddleware); // Log requests to console
app.use(fileLoggerMiddleware); // Log requests to file
app.use("/api", routes);

// This route should be at the end to avoid conflicts with other routes
app.get("/:shortCode", redirectUrlController);

// _req is unused, so we prefix it with _ to avoid lint warnings
app.get("/", (_req, res) => {
  res.send("Backend with TypeScript is running");
});

app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});

app.use(globalErrorHandler);

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    logger.info(`✅ Server running on port ${PORT}`);
  });
};

startServer();
