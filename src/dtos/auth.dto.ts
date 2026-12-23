// src/dtos/auth.dto.ts
import { z } from "zod";

import { sanitizeText } from "../helpers/sanitize.helper";
// import type { UserPublic } from "../models/user.model";

export const registerSchema = z
  .object({
    name: z
      .string()
      .transform(sanitizeText)
      .pipe(
        z
          .string()
          .min(1, { message: "Name cannot be empty" })
          .max(100, { message: "Name must be at most 100 characters" }),
      )
      .optional(),
    email: z
      .string()
      .transform((value) => sanitizeText(value).toLowerCase())
      .pipe(
        z
          .email({ error: "Invalid email format" })
          .max(255, { message: "Email must be at most 255 characters" }),
      ),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" })
      .max(128, { message: "Password must be at most 128 characters" }),
  })
  .strict();

export type RegisterDto = z.infer<typeof registerSchema>;

export const loginSchema = z
  .object({
    email: z
      .string()
      .transform((value) => sanitizeText(value).toLowerCase())
      .pipe(z.email({ error: "Invalid email format" })),
    password: z.string().min(1, { message: "Password is required" }),
  })
  .strict();

export type LoginDto = z.infer<typeof loginSchema>;

// export interface AuthResponseDto {
//   user: UserPublic; // Pick<UserModel, "id" | "name" | "email"> — nunca expõe password
//   token: string;
// }
