import { redis_client } from "./connection.redis";
import { OtpTypeEnum } from "../common/enum/user.enum";

// كل أسماء الـ keys في مكان واحد عشان ميحصلش typo
export const redisKeys = {
  otp: (email: string, type: OtpTypeEnum) => `otp::${type}::${email}`,
  otpAttempts: (email: string, type: OtpTypeEnum) =>
    `otp::attempts::${type}::${email}`,
  otpCooldown: (email: string, type: OtpTypeEnum) =>
    `otp::cooldown::${type}::${email}`,
  otpMax: (email: string, type: OtpTypeEnum) => `otp::max::${type}::${email}`,
  otpBlock: (email: string, type: OtpTypeEnum) =>
    `otp::block::${type}::${email}`,
  revokeToken: (userId: string, jti: string) =>
    `revoke_token::${userId}::${jti}`,
  loginFail: (email: string) => `login::fail::${email}`,
  loginBan: (email: string) => `login::ban::${email}`,
};

/*------------------------------ Redis Service ------------------------------*/
class RedisService {
  async set({
    key,
    value,
    ttl,
  }: {
    key: string;
    value: unknown;
    ttl?: number;
  }) {
    const data = typeof value === "string" ? value : JSON.stringify(value);
    return ttl
      ? redis_client.set(key, data, { EX: ttl })
      : redis_client.set(key, data);
  }

  async get<T = string>(key: string): Promise<T | null> {
    const value = await redis_client.get(key);
    if (value === null || value === undefined) return null;
    try {
      return JSON.parse(String(value)) as T;
    } catch {
      return value as T;
    }
  }

  async ttl(key: string): Promise<number> {
    return Number(await redis_client.ttl(key));
  }

  async exists(key: string): Promise<boolean> {
    return Number(await redis_client.exists(key)) > 0;
  }

  async incr(key: string, ttl?: number): Promise<number> {
    const count = Number(await redis_client.incr(key));
    if (count === 1 && ttl) await redis_client.expire(key, ttl);
    return count;
  }

  async del(key: string | string[]): Promise<number> {
    const keys = Array.isArray(key) ? key : [key];
    if (!keys.length) return 0;
    return Number(await redis_client.del(keys));
  }
}

export default new RedisService();
