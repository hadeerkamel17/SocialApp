import * as z from "zod";
import { Types } from "mongoose";

export const generalFields = {
  id: z
    .string()
    .refine((v) => Types.ObjectId.isValid(v), { message: "invalid id" }),
  email: z.email().trim().toLowerCase(),
  password: z
    .string()
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/,
      "password must be 8+ chars with upper, lower, number and symbol",
    ),
  otp: z.string().regex(/^\d{6}$/, "otp must be 6 digits"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};
