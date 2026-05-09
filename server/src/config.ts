import dotenv from "dotenv";
import path from "path";

dotenv.config();

export const config = {
  port: Number(process.env.PORT ?? 8080),
  host: process.env.HOST ?? "0.0.0.0",
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-change-me",
  dbPath: path.resolve(process.cwd(), process.env.DB_PATH ?? "./data/syndicate.db"),
  corsOrigin: (process.env.CORS_ORIGIN ?? "*")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  tickIntervalMs: Number(process.env.TICK_INTERVAL_MS ?? 2000),
};
