import "../types/express.types";
import { type Request, type Response, type NextFunction } from "express";
import { RoleEnum } from "../enum/user.enum";
import { AppError } from "../utils/globalErrorHandling";

export const authorization = (roles: RoleEnum[] = Object.values(RoleEnum)) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user?.role || !roles.includes(req.user.role)) {
      throw new AppError("UnAuthorized", 403);
    }
    next();
  };
};
