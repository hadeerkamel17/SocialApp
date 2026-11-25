import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import { partial } from "./../../../node_modules/zod/v4/mini/schemas";
import { AppError } from "../utils/globalErrorHandling";
type reqType = keyof Request;
type schemaType = Partial<Record<reqType, ZodType>>;
export const validation = (schema: schemaType) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ResultError = [];
    for (const key of Object.keys(schema) as reqType[]) {
      if (!schema[key]) continue;
      const result = schema[key].safeParse(req[key]);
      if (!result.success) {
        ResultError.push(result.error.message);
      }
    }
    if (ResultError.length > 0) {
      throw new AppError(JSON.parse(ResultError.join(",")), 400);
    }
    next();
  };
};
