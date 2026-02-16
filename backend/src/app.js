import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { config } from "./config/config.js";

import authRoutes from "./routes/auth.js";
import studentRoutes from "./routes/students.js";
import courseRoutes from "./routes/courses.js";
import { errorHandler } from "./middlewares/errorHandler.js";

export function createApp() {
  const app = express();

  // Security headers
  app.use(helmet());

  // Basic rate limiting
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 300,
    }),
  );

  // Body parsers
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // CORS (required for HTTPOnly cookies)
  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests with no origin (like Postman) and allow your frontend origin
        if (!origin) return callback(null, true);
        if (origin === config.corsOrigin) return callback(null, true);
        return callback(new Error("Not allowed by CORS"));
      },
      credentials: true,
    }),
  );

  // Health check
  app.get("/api/health", (req, res) => res.json({ ok: true }));

  // Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/students", studentRoutes);
  app.use("/api/courses", courseRoutes);

  // 404
  app.use((req, res) => res.status(404).json({ message: "Not found" }));

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
}
