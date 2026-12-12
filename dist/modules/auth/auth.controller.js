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
const express_1 = require("express");
const auth_service_1 = __importDefault(require("./auth.service"));
const validation_1 = require("../../common/middleware/validation");
const authentication_1 = require("../../common/middleware/authentication");
const user_enum_1 = require("../../common/enum/user.enum");
const AV = __importStar(require("./auth.validation"));
const authRouter = (0, express_1.Router)();
authRouter.post("/signup", (0, validation_1.validation)(AV.signUpSchema), auth_service_1.default.signUp);
authRouter.patch("/confirm-email", (0, validation_1.validation)(AV.confirmEmailSchema), auth_service_1.default.confirmEmail);
authRouter.post("/resend-confirm-otp", (0, validation_1.validation)(AV.emailOnlySchema), auth_service_1.default.resendConfirmEmailOtp);
authRouter.post("/login", (0, validation_1.validation)(AV.loginSchema), auth_service_1.default.login);
authRouter.post("/login/google", (0, validation_1.validation)(AV.googleSchema), auth_service_1.default.loginWithGoogle);
authRouter.post("/refresh-token", (0, authentication_1.authentication)(user_enum_1.TokenTypeEnum.refresh), auth_service_1.default.refreshToken);
authRouter.post("/logout", (0, authentication_1.authentication)(), (0, validation_1.validation)(AV.logoutSchema), auth_service_1.default.logout);
authRouter.post("/forget-password", (0, validation_1.validation)(AV.emailOnlySchema), auth_service_1.default.forgetPassword);
authRouter.patch("/reset-password", (0, validation_1.validation)(AV.resetPasswordSchema), auth_service_1.default.resetPassword);
exports.default = authRouter;
