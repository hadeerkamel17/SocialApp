"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GOOGLE_CLIENT_ID = exports.EMAIL_PASS = exports.EMAIL_USER = exports.ENCRYPTION_KEY = exports.SALT_ROUNDS = exports.REFRESH_TOKEN_EXPIRES = exports.ACCESS_TOKEN_EXPIRES = exports.REFRESH_TOKEN_SECRET = exports.ACCESS_TOKEN_SECRET = exports.REDIS_URL = exports.DB_URI = exports.PORT = void 0;
const dotenv_1 = require("dotenv");
const node_path_1 = require("node:path");
const NODE_ENV = process.env.NODE_ENV ?? "development";
const envpath = {
    development: ".env.development",
    production: ".env.production",
};
(0, dotenv_1.config)({ path: (0, node_path_1.resolve)(envpath[NODE_ENV]) });
exports.PORT = +process.env.PORT;
exports.DB_URI = process.env.DB_URI;
exports.REDIS_URL = process.env.REDIS_URL;
exports.ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
exports.REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
exports.ACCESS_TOKEN_EXPIRES = +(process.env.ACCESS_TOKEN_EXPIRES ?? 60 * 15);
exports.REFRESH_TOKEN_EXPIRES = +(process.env.REFRESH_TOKEN_EXPIRES ?? 60 * 60 * 24 * 7);
exports.SALT_ROUNDS = +(process.env.SALT_ROUNDS ?? 12);
exports.ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
exports.EMAIL_USER = process.env.EMAIL_USER;
exports.EMAIL_PASS = process.env.EMAIL_PASS;
exports.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
