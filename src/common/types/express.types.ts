import { type UserDocument } from "../../DB/models/user.model";
import { type AppJwtPayload } from "../security/token";

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
      decoded?: AppJwtPayload;
    }
  }
}

export {};
