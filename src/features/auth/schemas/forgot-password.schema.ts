import { z } from "zod";
import { emailField } from "@/features/auth/schemas/fields";

/** Forgot password — API Design §3 (POST /api/auth/forgot-password). */
export const forgotPasswordSchema = z.object({
  email: emailField,
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
