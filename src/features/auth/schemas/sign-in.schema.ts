import { z } from "zod";
import { emailField } from "@/features/auth/schemas/fields";

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

export type SignInValues = z.infer<typeof signInSchema>;
