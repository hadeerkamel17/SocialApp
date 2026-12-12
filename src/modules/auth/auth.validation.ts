import * as z from "zod";
import { GenderEnum, LogoutEnum } from "../../common/enum/user.enum";
import { generalFields } from "../../common/utils/generalFields";

export const signUpSchema = {
  body: z
    .strictObject({
      fName: z.string().min(3).max(20).trim(),
      lName: z.string().min(3).max(20).trim(),
      email: generalFields.email,
      password: generalFields.password,
      cPassword: z.string(),
      gender: z.enum(GenderEnum).optional(),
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

export const confirmEmailSchema = {
  body: z.strictObject({ email: generalFields.email, otp: generalFields.otp }),
};

export const emailOnlySchema = {
  body: z.strictObject({ email: generalFields.email }),
};

export const loginSchema = {
  body: z.strictObject({
    email: generalFields.email,
    password: z.string().min(1),
  }),
};

export const googleSchema = {
  body: z.strictObject({ idToken: z.string().min(1) }),
};

export const logoutSchema = {
  query: z.object({ flag: z.enum(LogoutEnum).optional() }),
};

export const resetPasswordSchema = {
  body: z
    .strictObject({
      email: generalFields.email,
      otp: generalFields.otp,
      password: generalFields.password,
      cPassword: z.string(),
    })
    .refine((val) => val.password === val.cPassword, {
      message: "password and confirm password must be the same",
      path: ["cPassword"],
    }),
};

export type SignUpDTO = z.infer<typeof signUpSchema.body>;
export type ConfirmEmailDTO = z.infer<typeof confirmEmailSchema.body>;
export type LoginDTO = z.infer<typeof loginSchema.body>;
export type ResetPasswordDTO = z.infer<typeof resetPasswordSchema.body>;
