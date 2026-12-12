"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalErrorHandling = exports.AppError = void 0;
const jsonwebtoken_1 = require("jsonwebtoken");
class AppError extends Error {
    message;
    statusCode;
    details;
    constructor(message, statusCode = 500, details) {
        super(message);
        this.message = message;
        this.statusCode = statusCode;
        this.details = details;
    }
}
exports.AppError = AppError;
const GlobalErrorHandling = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message;
    if (err instanceof jsonwebtoken_1.JsonWebTokenError) {
        statusCode = 401;
        message = `invalid token: ${err.message}`;
    }
    if (err?.code === 11000) {
        statusCode = 409;
        message = `duplicate value: ${Object.keys(err.keyValue ?? {}).join(",")}`;
    }
    res.status(statusCode).json({
        success: false,
        message,
        statusCode,
        details: err.details,
        stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
    });
};
exports.GlobalErrorHandling = GlobalErrorHandling;
