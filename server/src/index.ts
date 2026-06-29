import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db";
const app = express();
import routes from "./routes";

// CORS configuration to allow requests from the frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true, // allow cookies from frontend
  }),
);

app.use(express.json());
app.use("/api", routes);

// _req is unused, so we prefix it with _ to avoid lint warnings
app.get("/", (_req, res) => {
  res.send("Backend with TypeScript is running");
});

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
  });
};

startServer();
