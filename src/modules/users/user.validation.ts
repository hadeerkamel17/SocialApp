import * as z from "zod";
import { GenderEnum } from "../../common/enum/user.enum";
import { generalFields } from "../../common/utils/generalFields";

export const userIdParamSchema = {
  params: z.strictObject({ userId: generalFields.id }),
};

export const paginationSchema = {
  query: z.object({ page: generalFields.page, limit: generalFields.limit }),
};

export const userListSchema = {
  ...userIdParamSchema,
  ...paginationSchema,
};

export const updateProfileSchema = {
  body: z
    .strictObject({
      fName: z.string().min(3).max(20).trim(),
      lName: z.string().min(3).max(20).trim(),
      gender: z.enum(GenderEnum),
      phone: z.string().regex(/^\+?\d{10,15}$/, "invalid phone"),
      bio: z.string().max(160).trim(),
      profileImage: z.url(),
    })
    .partial()
    .refine((val) => Object.keys(val).length > 0, {
      message: "send at least one field to update",
    }),
};

export const updatePasswordSchema = {
  body: z
    .strictObject({
      oldPassword: z.string().min(1),
      newPassword: generalFields.password,
      cPassword: z.string(),
    })
    .refine((val) => val.newPassword === val.cPassword, {
      message: "password and confirm password must be the same",
      path: ["cPassword"],
    })
    .refine((val) => val.newPassword !== val.oldPassword, {
      message: "new password must be different from old password",
      path: ["newPassword"],
    }),
};

export const privacySchema = {
  body: z.strictObject({ isPrivate: z.boolean() }),
};

export const searchSchema = {
  query: z.object({
    q: z.string().trim().min(1).max(50),
    page: generalFields.page,
    limit: generalFields.limit,
  }),
};

export const suggestionsSchema = {
  query: z.object({ limit: generalFields.limit }),
};

export type UpdateProfileDTO = z.infer<typeof updateProfileSchema.body>;
export type UpdatePasswordDTO = z.infer<typeof updatePasswordSchema.body>;
export type SearchDTO = z.infer<typeof searchSchema.query>;
export type PaginationDTO = z.infer<typeof paginationSchema.query>;
