import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri:
    process.env.MONGODB_URI || "mongodb://localhost:27017/student-course-db",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_later",
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_change_later",
  accessTokenExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
};

// Fail-fast for production
if (config.nodeEnv === "production") {
  ["mongoUri", "jwtAccessSecret", "jwtRefreshSecret"].forEach((k) => {
    if (!config[k]) throw new Error(`Missing required env var: ${k}`);
  });
}
