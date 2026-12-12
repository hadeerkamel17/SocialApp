"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("../../common/types/express.types");
const google_auth_library_1 = require("google-auth-library");
const user_model_1 = __importDefault(require("../../DB/models/user.model"));
const redis_service_1 = __importStar(require("../../DB/redis.service"));
const globalErrorHandling_1 = require("../../common/utils/globalErrorHandling");
const response_success_1 = require("../../common/utils/response.success");
const hash_1 = require("../../common/security/hash");
const encrypt_1 = require("../../common/security/encrypt");
const token_1 = require("../../common/security/token");
const otp_service_1 = require("../../common/service/otp.service");
const user_enum_1 = require("../../common/enum/user.enum");
const config_service_1 = require("../../config/config.service");
const MAX_LOGIN_FAILS = 5;
const LOGIN_BAN_TTL = 60 * 5;
class AuthService {
    _userModel = user_model_1.default;
    _googleClient = new google_auth_library_1.OAuth2Client();
    signUp = async (req, res, next) => {
        const { fName, lName, email, password, gender, phone } = req.body;
        if (await this._userModel.exists({ email })) {
            throw new globalErrorHandling_1.AppError("Email Already Exist", 409);
        }
        const user = await this._userModel.create({
            fName,
            lName,
            email,
            password: await (0, hash_1.hash)(password),
            provider: user_enum_1.ProviderEnum.system,
            ...(gender && { gender }),
            ...(phone && { phone: (0, encrypt_1.encrypt)(phone) }),
        });
        await (0, otp_service_1.sendOtp)({ email, type: user_enum_1.OtpTypeEnum.confirmEmail });
        return (0, response_success_1.successResponse)({
            res,
            status: 201,
            message: "user created, check your email to confirm your account",
            data: { user },
        });
    };
    confirmEmail = async (req, res, next) => {
        const { email, otp } = req.body;
        const user = await this._userModel.findOne({
            email,
            provider: user_enum_1.ProviderEnum.system,
            isConfirmed: false,
        });
        if (!user)
            throw new globalErrorHandling_1.AppError("user not exist or already confirmed", 404);
        await (0, otp_service_1.verifyOtp)({ email, otp, type: user_enum_1.OtpTypeEnum.confirmEmail });
        user.isConfirmed = true;
        await user.save();
        return (0, response_success_1.successResponse)({ res, message: "email confirmed successfully" });
    };
    resendConfirmEmailOtp = async (req, res, next) => {
        const { email } = req.body;
        const user = await this._userModel.findOne({
            email,
            provider: user_enum_1.ProviderEnum.system,
            isConfirmed: false,
        });
        if (!user)
            throw new globalErrorHandling_1.AppError("user not exist or already confirmed", 404);
        await (0, otp_service_1.sendOtp)({ email, type: user_enum_1.OtpTypeEnum.confirmEmail });
        return (0, response_success_1.successResponse)({ res, message: "otp sent" });
    };
    login = async (req, res, next) => {
        const { email, password } = req.body;
        const banTTL = await redis_service_1.default.ttl(redis_service_1.redisKeys.loginBan(email));
        if (banTTL > 0) {
            throw new globalErrorHandling_1.AppError(`account temporarily locked, try again after ${banTTL} seconds`, 429);
        }
        const user = await this._userModel.findOne({
            email,
            provider: user_enum_1.ProviderEnum.system,
        });
        if (!user)
            throw new globalErrorHandling_1.AppError("invalid email or password", 401);
        if (!user.isConfirmed)
            throw new globalErrorHandling_1.AppError("please confirm your email first", 403);
        if (!(await (0, hash_1.compare)(password, user.password))) {
            const fails = await redis_service_1.default.incr(redis_service_1.redisKeys.loginFail(email), LOGIN_BAN_TTL);
            if (fails >= MAX_LOGIN_FAILS) {
                await redis_service_1.default.set({
                    key: redis_service_1.redisKeys.loginBan(email),
                    value: "1",
                    ttl: LOGIN_BAN_TTL,
                });
                await redis_service_1.default.del(redis_service_1.redisKeys.loginFail(email));
                throw new globalErrorHandling_1.AppError("too many failed attempts, account locked for 5 minutes", 429);
            }
            throw new globalErrorHandling_1.AppError(`invalid email or password, ${MAX_LOGIN_FAILS - fails} attempts left`, 401);
        }
        await redis_service_1.default.del(redis_service_1.redisKeys.loginFail(email));
        return (0, response_success_1.successResponse)({
            res,
            message: "login successfully",
            data: { tokens: (0, token_1.generateTokens)(user), user },
        });
    };
    loginWithGoogle = async (req, res, next) => {
        const { idToken } = req.body;
        const ticket = await this._googleClient.verifyIdToken({
            idToken,
            audience: config_service_1.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload?.email || !payload.email_verified) {
            throw new globalErrorHandling_1.AppError("google account email not verified", 400);
        }
        const email = payload.email.toLowerCase();
        let user = await this._userModel.findOne({ email });
        let status = 200;
        if (user && user.provider === user_enum_1.ProviderEnum.system) {
            throw new globalErrorHandling_1.AppError("this email is registered with password, please login with email", 409);
        }
        if (!user) {
            user = await this._userModel.create({
                fName: payload.given_name ?? "google",
                lName: payload.family_name ?? "user",
                email,
                ...(payload.picture && { profileImage: payload.picture }),
                provider: user_enum_1.ProviderEnum.google,
                isConfirmed: true,
            });
            status = 201;
        }
        return (0, response_success_1.successResponse)({
            res,
            status,
            message: "login with google successfully",
            data: { tokens: (0, token_1.generateTokens)(user), user },
        });
    };
    refreshToken = async (req, res, next) => {
        await (0, token_1.revokeToken)(req.decoded);
        return (0, response_success_1.successResponse)({
            res,
            message: "token refreshed",
            data: { tokens: (0, token_1.generateTokens)(req.user) },
        });
    };
    logout = async (req, res, next) => {
        const flag = req.query.flag ?? user_enum_1.LogoutEnum.current;
        if (flag === user_enum_1.LogoutEnum.all) {
            req.user.changeCredentialAt = new Date();
            await req.user.save();
        }
        else {
            await (0, token_1.revokeToken)(req.decoded);
        }
        return (0, response_success_1.successResponse)({
            res,
            message: flag === user_enum_1.LogoutEnum.all ? "logged out from all devices" : "logged out",
        });
    };
    forgetPassword = async (req, res, next) => {
        const { email } = req.body;
        const user = await this._userModel.findOne({
            email,
            provider: user_enum_1.ProviderEnum.system,
            isConfirmed: true,
        });
        if (!user)
            throw new globalErrorHandling_1.AppError("user not found", 404);
        await (0, otp_service_1.sendOtp)({ email, type: user_enum_1.OtpTypeEnum.resetPassword });
        return (0, response_success_1.successResponse)({
            res,
            message: "reset password otp sent to your email",
        });
    };
    resetPassword = async (req, res, next) => {
        const { email, otp, password } = req.body;
        const user = await this._userModel.findOne({
            email,
            provider: user_enum_1.ProviderEnum.system,
            isConfirmed: true,
        });
        if (!user)
            throw new globalErrorHandling_1.AppError("user not found", 404);
        await (0, otp_service_1.verifyOtp)({ email, otp, type: user_enum_1.OtpTypeEnum.resetPassword });
        user.password = await (0, hash_1.hash)(password);
        user.changeCredentialAt = new Date();
        await user.save();
        return (0, response_success_1.successResponse)({
            res,
            message: "password reset successfully, please login",
        });
    };
}
exports.default = new AuthService();
