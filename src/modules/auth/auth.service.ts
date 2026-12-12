import "../../common/types/express.types";
import { type Request, type Response, type NextFunction } from "express";
import { OAuth2Client } from "google-auth-library";
import userModel from "../../DB/models/user.model";
import redisService, { redisKeys } from "../../DB/redis.service";
import { AppError } from "../../common/utils/globalErrorHandling";
import { successResponse } from "../../common/utils/response.success";
import { compare, hash } from "../../common/security/hash";
import { encrypt } from "../../common/security/encrypt";
import { generateTokens, revokeToken } from "../../common/security/token";
import { sendOtp, verifyOtp } from "../../common/service/otp.service";
import {
  LogoutEnum,
  OtpTypeEnum,
  ProviderEnum,
} from "../../common/enum/user.enum";
import { GOOGLE_CLIENT_ID } from "../../config/config.service";
import type {
  ConfirmEmailDTO,
  LoginDTO,
  ResetPasswordDTO,
  SignUpDTO,
} from "./auth.validation";

const MAX_LOGIN_FAILS = 5;
const LOGIN_BAN_TTL = 60 * 5;

class AuthService {
  private readonly _userModel = userModel;
  private readonly _googleClient = new OAuth2Client();

  /*------------------------------ Sign Up ------------------------------*/
  signUp = async (req: Request, res: Response, next: NextFunction) => {
    const { fName, lName, email, password, gender, phone }: SignUpDTO =
      req.body;

    if (await this._userModel.exists({ email })) {
      throw new AppError("Email Already Exist", 409);
    }

    const user = await this._userModel.create({
      fName,
      lName,
      email,
      password: await hash(password),
      provider: ProviderEnum.system,
      ...(gender && { gender }),
      ...(phone && { phone: encrypt(phone) }),
    });

    await sendOtp({ email, type: OtpTypeEnum.confirmEmail });
    return successResponse({
      res,
      status: 201,
      message: "user created, check your email to confirm your account",
      data: { user },
    });
  };

  /*------------------------------ Confirm Email ------------------------------*/
  confirmEmail = async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp }: ConfirmEmailDTO = req.body;
    const user = await this._userModel.findOne({
      email,
      provider: ProviderEnum.system,
      isConfirmed: false,
    });
    if (!user) throw new AppError("user not exist or already confirmed", 404);

    await verifyOtp({ email, otp, type: OtpTypeEnum.confirmEmail });
    user.isConfirmed = true;
    await user.save();
    return successResponse({ res, message: "email confirmed successfully" });
  };

  /*------------------------------ Resend Confirm OTP ------------------------------*/
  resendConfirmEmailOtp = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const { email } = req.body as { email: string };
    const user = await this._userModel.findOne({
      email,
      provider: ProviderEnum.system,
      isConfirmed: false,
    });
    if (!user) throw new AppError("user not exist or already confirmed", 404);

    await sendOtp({ email, type: OtpTypeEnum.confirmEmail });
    return successResponse({ res, message: "otp sent" });
  };

  /*------------------------------ Login ------------------------------*/
  login = async (req: Request, res: Response, next: NextFunction) => {
    const { email, password }: LoginDTO = req.body;

    const banTTL = await redisService.ttl(redisKeys.loginBan(email));
    if (banTTL > 0) {
      throw new AppError(
        `account temporarily locked, try again after ${banTTL} seconds`,
        429,
      );
    }

    const user = await this._userModel.findOne({
      email,
      provider: ProviderEnum.system,
    });
    if (!user) throw new AppError("invalid email or password", 401);
    if (!user.isConfirmed)
      throw new AppError("please confirm your email first", 403);

    if (!(await compare(password, user.password!))) {
      const fails = await redisService.incr(
        redisKeys.loginFail(email),
        LOGIN_BAN_TTL,
      );
      if (fails >= MAX_LOGIN_FAILS) {
        await redisService.set({
          key: redisKeys.loginBan(email),
          value: "1",
          ttl: LOGIN_BAN_TTL,
        });
        await redisService.del(redisKeys.loginFail(email));
        throw new AppError(
          "too many failed attempts, account locked for 5 minutes",
          429,
        );
      }
      throw new AppError(
        `invalid email or password, ${MAX_LOGIN_FAILS - fails} attempts left`,
        401,
      );
    }

    await redisService.del(redisKeys.loginFail(email));
    return successResponse({
      res,
      message: "login successfully",
      data: { tokens: generateTokens(user), user },
    });
  };

  /*------------------------------ Google Sign-in (OAuth 2.0) ------------------------------*/
  loginWithGoogle = async (req: Request, res: Response, next: NextFunction) => {
    const { idToken } = req.body as { idToken: string };

    const ticket = await this._googleClient.verifyIdToken({
      idToken,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) {
      throw new AppError("google account email not verified", 400);
    }

    const email = payload.email.toLowerCase();
    let user = await this._userModel.findOne({ email });
    let status = 200;

    if (user && user.provider === ProviderEnum.system) {
      throw new AppError(
        "this email is registered with password, please login with email",
        409,
      );
    }

    if (!user) {
      user = await this._userModel.create({
        fName: payload.given_name ?? "google",
        lName: payload.family_name ?? "user",
        email,
        ...(payload.picture && { profileImage: payload.picture }),
        provider: ProviderEnum.google,
        isConfirmed: true,
      });
      status = 201;
    }

    return successResponse({
      res,
      status,
      message: "login with google successfully",
      data: { tokens: generateTokens(user), user },
    });
  };

  /*------------------------------ Refresh Token (Rotation) ------------------------------*/
  // الراوت ده بيعدي على authentication(TokenTypeEnum.refresh)
  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    await revokeToken(req.decoded!); // نلغي القديم => الـ refresh token يتستخدم مرة واحدة
    return successResponse({
      res,
      message: "token refreshed",
      data: { tokens: generateTokens(req.user!) },
    });
  };

  /*------------------------------ Logout / Revocation ------------------------------*/
  logout = async (req: Request, res: Response, next: NextFunction) => {
    const flag = (req.query.flag as LogoutEnum) ?? LogoutEnum.current;

    if (flag === LogoutEnum.all) {
      // كل التوكنز اللي اتعملت قبل اللحظة دي تبقى invalid
      req.user!.changeCredentialAt = new Date();
      await req.user!.save();
    } else {
      await revokeToken(req.decoded!);
    }
    return successResponse({
      res,
      message:
        flag === LogoutEnum.all ? "logged out from all devices" : "logged out",
    });
  };

  /*------------------------------ Forget Password (send OTP) ------------------------------*/
  forgetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body as { email: string };
    const user = await this._userModel.findOne({
      email,
      provider: ProviderEnum.system,
      isConfirmed: true,
    });
    if (!user) throw new AppError("user not found", 404);

    await sendOtp({ email, type: OtpTypeEnum.resetPassword });
    return successResponse({
      res,
      message: "reset password otp sent to your email",
    });
  };

  /*------------------------------ Reset Password ------------------------------*/
  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp, password }: ResetPasswordDTO = req.body;
    const user = await this._userModel.findOne({
      email,
      provider: ProviderEnum.system,
      isConfirmed: true,
    });
    if (!user) throw new AppError("user not found", 404);

    await verifyOtp({ email, otp, type: OtpTypeEnum.resetPassword });
    user.password = await hash(password);
    user.changeCredentialAt = new Date(); // يقفل كل الـ sessions القديمة
    await user.save();
    return successResponse({
      res,
      message: "password reset successfully, please login",
    });
  };
}

export default new AuthService();
