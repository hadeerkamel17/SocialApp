"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DB_URI = exports.PORT = void 0;
const dotenv_1 = require("dotenv");
const node_path_1 = require("node:path");
const NODE_ENV = process.env.NODE_ENV;
const envpath = {
    development: ".env.development",
    production: ".env.production",
};
(0, dotenv_1.config)({ path: (0, node_path_1.resolve)(envpath[NODE_ENV]) });
exports.PORT = +process.env.PORT;
exports.DB_URI = process.env.DB_URI;
