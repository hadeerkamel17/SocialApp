import { type Request, type Response, type NextFunction } from "express";
import { type ZodType } from "zod";
import { AppError } from "../utils/globalErrorHandling";

type ReqKey = "body" | "params" | "query" | "headers";
export type SchemaType = Partial<Record<ReqKey, ZodType>>;

export const validation = (schema: SchemaType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: { key: ReqKey; path: string; message: string }[] = [];

    for (const key of Object.keys(schema) as ReqKey[]) {
      const result = schema[key]!.safeParse(req[key]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            key,
            path: issue.path.join("."),
            message: issue.message,
          });
        }
      } else if (key !== "headers") {
        Object.defineProperty(req, key, {
          value: result.data,
          writable: true,
          configurable: true,
        });
      }
    }

    if (errors.length) throw new AppError("validation error", 400, errors);
    next();
  };
};
