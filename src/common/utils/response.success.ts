import { type Response } from "express";

export const successResponse = <T = unknown>({
  res,
  status = 200,
  message = "Done",
  data,
}: {
  res: Response;
  status?: number;
  message?: string;
  data?: T;
}) => {
  return res.status(status).json({ success: true, message, data });
};
