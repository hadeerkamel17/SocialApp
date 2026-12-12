import jwt, { type JwtPayload } from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import {
  ACCESS_TOKEN_EXPIRES,
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_EXPIRES,
  REFRESH_TOKEN_SECRET,
} from "../../config/config.service";
import { TokenTypeEnum } from "../enum/user.enum";
import redisService, { redisKeys } from "../../DB/redis.service";
import { type UserDocument } from "../../DB/models/user.model";

export interface AppJwtPayload extends JwtPayload {
  id: string;
  email: string;
  type: TokenTypeEnum;
  jti: string;
  iat: number;
  exp: number;
}

const secrets: Record<TokenTypeEnum, string> = {
  [TokenTypeEnum.access]: ACCESS_TOKEN_SECRET,
  [TokenTypeEnum.refresh]: REFRESH_TOKEN_SECRET,
};

export const generateTokens = (user: UserDocument) => {
  const jti = randomUUID();
  const payload = { id: user._id.toString(), email: user.email };

  const access_token = jwt.sign(
    { ...payload, type: TokenTypeEnum.access },
    ACCESS_TOKEN_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRES, jwtid: jti },
  );
  const refresh_token = jwt.sign(
    { ...payload, type: TokenTypeEnum.refresh },
    REFRESH_TOKEN_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRES, jwtid: jti },
  );
  return { access_token, refresh_token };
};

export const verifyToken = (token: string, type: TokenTypeEnum) => {
  const decoded = jwt.verify(token, secrets[type]) as AppJwtPayload;
  if (decoded.type !== type) {
    throw new jwt.JsonWebTokenError(`expected ${type} token`);
  }
  return decoded;
};

export const revokeToken = async (decoded: AppJwtPayload) => {
  const now = Math.floor(Date.now() / 1000);
  const ttl = decoded.iat + REFRESH_TOKEN_EXPIRES - now;
  if (ttl <= 0) return;
  await redisService.set({
    key: redisKeys.revokeToken(decoded.id, decoded.jti),
    value: "1",
    ttl,
  });
};

export const isTokenRevoked = (decoded: AppJwtPayload) =>
  redisService.exists(redisKeys.revokeToken(decoded.id, decoded.jti));
