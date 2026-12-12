import { randomInt } from "node:crypto";
import redisService, { redisKeys } from "../../DB/redis.service";
import { OtpTypeEnum } from "../enum/user.enum";
import { AppError } from "../utils/globalErrorHandling";
import { compare, hash } from "../security/hash";
import { emailEvent } from "../utils/events";
import { emailTemplate } from "../utils/email.template";

const OTP_TTL = 60 * 10;
const COOLDOWN = 60;
const MAX_SENDS = 3;
const BLOCK_TTL = 60 * 10;
const MAX_WRONG = 5;

const subjects: Record<OtpTypeEnum, string> = {
  [OtpTypeEnum.confirmEmail]: "Confirm your email",
  [OtpTypeEnum.resetPassword]: "Reset your password",
};

export const generateOtp = () => randomInt(100000, 1000000).toString();

export const sendOtp = async ({
  email,
  type,
}: {
  email: string;
  type: OtpTypeEnum;
}) => {
  const blockTTL = await redisService.ttl(redisKeys.otpBlock(email, type));
  if (blockTTL > 0) {
    throw new AppError(
      `you are blocked, try again after ${blockTTL} seconds`,
      429,
    );
  }

  const cooldownTTL = await redisService.ttl(
    redisKeys.otpCooldown(email, type),
  );
  if (cooldownTTL > 0) {
    throw new AppError(`you can resend otp after ${cooldownTTL} seconds`, 429);
  }

  const sends = await redisService.incr(
    redisKeys.otpMax(email, type),
    BLOCK_TTL,
  );
  if (sends > MAX_SENDS) {
    await redisService.set({
      key: redisKeys.otpBlock(email, type),
      value: "1",
      ttl: BLOCK_TTL,
    });
    await redisService.del(redisKeys.otpMax(email, type));
    throw new AppError("too many requests, try again after 10 minutes", 429);
  }

  const otp = generateOtp();
  await redisService.set({
    key: redisKeys.otp(email, type),
    value: await hash(otp),
    ttl: OTP_TTL,
  });
  await redisService.set({
    key: redisKeys.otpCooldown(email, type),
    value: "1",
    ttl: COOLDOWN,
  });
  await redisService.del(redisKeys.otpAttempts(email, type));

  emailEvent.emit("sendEmail", {
    to: email,
    subject: subjects[type],
    html: emailTemplate({
      title: subjects[type],
      otp,
      expiresInMin: OTP_TTL / 60,
    }),
  });
};

export const verifyOtp = async ({
  email,
  type,
  otp,
}: {
  email: string;
  type: OtpTypeEnum;
  otp: string;
}) => {
  const otpHash = await redisService.get<string>(redisKeys.otp(email, type));
  if (!otpHash) throw new AppError("otp expired or not found", 400);

  if (!(await compare(otp, String(otpHash)))) {
    const wrong = await redisService.incr(
      redisKeys.otpAttempts(email, type),
      OTP_TTL,
    );
    if (wrong >= MAX_WRONG) {
      await redisService.del([
        redisKeys.otp(email, type),
        redisKeys.otpAttempts(email, type),
      ]);
      throw new AppError("too many wrong attempts, request a new otp", 400);
    }
    throw new AppError(`invalid otp, ${MAX_WRONG - wrong} attempts left`, 400);
  }

  await redisService.del([
    redisKeys.otp(email, type),
    redisKeys.otpAttempts(email, type),
    redisKeys.otpMax(email, type),
    redisKeys.otpCooldown(email, type),
  ]);
};
