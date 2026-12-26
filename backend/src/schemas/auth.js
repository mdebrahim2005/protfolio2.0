import { z } from "zod";
import { email } from "./common.js";

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(200),
});

// bcrypt reads only the first 72 bytes, so a longer password is refused, not cut.
export const newPassword = z
  .string()
  .min(12, "Use at least 12 characters")
  .refine((value) => Buffer.byteLength(value) <= 72, "Use at most 72 characters");

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password").max(200),
  newPassword,
});
