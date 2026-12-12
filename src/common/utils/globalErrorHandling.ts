import { type Request, type Response, type NextFunction } from "express";
import { JsonWebTokenError } from "jsonwebtoken";

export class AppError extends Error {
  constructor(
    public message: any,
    public statusCode: number = 500,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const GlobalErrorHandling = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;

  // jwt errors (expired / invalid signature) => 401 بدل 500
  if (err instanceof JsonWebTokenError) {
    statusCode = 401;
    message = `invalid token: ${err.message}`;
  }
  // mongo duplicate key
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
