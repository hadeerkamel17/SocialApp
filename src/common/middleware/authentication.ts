import "../types/express.types";
import { type Request, type Response, type NextFunction } from "express";
import { TokenTypeEnum } from "../enum/user.enum";
import { AppError } from "../utils/globalErrorHandling";
import { isTokenRevoked, verifyToken } from "../security/token";
import userModel from "../../DB/models/user.model";

export const authentication = (
  tokenType: TokenTypeEnum = TokenTypeEnum.access,
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const { authorization } = req.headers;
    if (!authorization?.startsWith("Bearer ")) {
      throw new AppError("token is required (Bearer <token>)", 401);
    }
    const token = authorization.split(" ")[1]!;
    const decoded = verifyToken(token, tokenType);

    const user = await userModel.findById(decoded.id);
    if (!user) throw new AppError("user not found", 404);
    if (!user.isConfirmed)
      throw new AppError("please confirm your email first", 403);

    if (
      user.changeCredentialAt &&
      Math.floor(user.changeCredentialAt.getTime() / 1000) > decoded.iat
    ) {
      throw new AppError("token expired, please login again", 401);
    }

    if (await isTokenRevoked(decoded)) {
      throw new AppError("token revoked, please login again", 401);
    }

    req.user = user;
    req.decoded = decoded;
    next();
  };
};
