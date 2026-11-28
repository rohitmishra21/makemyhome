import { z } from "zod";
import { PASSWORD_MIN_LENGTH, TEXT_LIMITS } from "@/lib/constants";
import { emailField } from "@/features/auth/schemas/fields";

/** Create account — API Design §3 (POST /api/auth/register). Reused by the server later. */
export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your full name")
    .max(TEXT_LIMITS.name, `Name can be up to ${TEXT_LIMITS.name} characters`),
  email: emailField,
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
});

export type SignUpValues = z.infer<typeof signUpSchema>;
