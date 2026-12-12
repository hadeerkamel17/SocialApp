import { config } from "dotenv";
import { resolve } from "node:path";
const NODE_ENV = process.env.NODE_ENV ?? "development";
const envpath = {
  development: ".env.development",
  production: ".env.production",
};
config({ path: resolve(envpath[NODE_ENV as keyof typeof envpath]) as string });

export const PORT = +process.env.PORT!;
export const DB_URI = process.env.DB_URI!;
export const REDIS_URL = process.env.REDIS_URL!;

// JWT
export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET!;
export const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET!;
export const ACCESS_TOKEN_EXPIRES = +(
  process.env.ACCESS_TOKEN_EXPIRES ?? 60 * 15
); // 15 min
export const REFRESH_TOKEN_EXPIRES = +(
  process.env.REFRESH_TOKEN_EXPIRES ?? 60 * 60 * 24 * 7
); // 7 days

// Security
export const SALT_ROUNDS = +(process.env.SALT_ROUNDS ?? 12);
export const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!; // must be 32 chars

// Email
export const EMAIL_USER = process.env.EMAIL_USER!;
export const EMAIL_PASS = process.env.EMAIL_PASS!;

// Google OAuth
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
