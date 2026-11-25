import { config } from "dotenv";
import { resolve } from "node:path";
const NODE_ENV = process.env.NODE_ENV;
const envpath = {
  development: ".env.development",
  production: ".env.production",
};
config({ path: resolve(envpath[NODE_ENV as keyof typeof envpath]) as string });
export const PORT = +process.env.PORT!;
export const DB_URI = process.env.DB_URI!;
