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
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordSchema = exports.logoutSchema = exports.googleSchema = exports.loginSchema = exports.emailOnlySchema = exports.confirmEmailSchema = exports.signUpSchema = void 0;
const z = __importStar(require("zod"));
const user_enum_1 = require("../../common/enum/user.enum");
const generalFields_1 = require("../../common/utils/generalFields");
exports.signUpSchema = {
    body: z
        .strictObject({
        fName: z.string().min(3).max(20).trim(),
        lName: z.string().min(3).max(20).trim(),
        email: generalFields_1.generalFields.email,
        password: generalFields_1.generalFields.password,
        cPassword: z.string(),
        gender: z.enum(user_enum_1.GenderEnum).optional(),
        phone: z
            .string()
            .regex(/^\+?\d{10,15}$/, "invalid phone")
            .optional(),
    })
        .refine((val) => val.password === val.cPassword, {
        message: "password and confirm password must be the same",
        path: ["cPassword"],
    }),
};
exports.confirmEmailSchema = {
    body: z.strictObject({ email: generalFields_1.generalFields.email, otp: generalFields_1.generalFields.otp }),
};
exports.emailOnlySchema = {
    body: z.strictObject({ email: generalFields_1.generalFields.email }),
};
exports.loginSchema = {
    body: z.strictObject({
        email: generalFields_1.generalFields.email,
        password: z.string().min(1),
    }),
};
exports.googleSchema = {
    body: z.strictObject({ idToken: z.string().min(1) }),
};
exports.logoutSchema = {
    query: z.object({ flag: z.enum(user_enum_1.LogoutEnum).optional() }),
};
exports.resetPasswordSchema = {
    body: z
        .strictObject({
        email: generalFields_1.generalFields.email,
        otp: generalFields_1.generalFields.otp,
        password: generalFields_1.generalFields.password,
        cPassword: z.string(),
    })
        .refine((val) => val.password === val.cPassword, {
        message: "password and confirm password must be the same",
        path: ["cPassword"],
    }),
};
