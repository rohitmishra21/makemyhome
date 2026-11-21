import "server-only";
import { z } from "zod";

/**
 * Server-only environment variables, validated with Zod.
 * Parsed lazily so `next build` works before every integration is configured;
 * a missing value fails loudly the first time a feature actually needs it.
 */
const serverEnvSchema = z.object({
  APP_URL: z.url().default("http://localhost:3000"),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  AUTH_SECRET: z.string().min(1, "AUTH_SECRET is required"),
  AUTH_GOOGLE_ID: z.string().min(1, "AUTH_GOOGLE_ID is required"),
  AUTH_GOOGLE_SECRET: z.string().min(1, "AUTH_GOOGLE_SECRET is required"),
  RESEND_API_KEY: z.string().min(1, "RESEND_API_KEY is required"),
  EMAIL_FROM: z.string().min(1, "EMAIL_FROM is required"),
  R2_ACCOUNT_ID: z.string().min(1, "R2_ACCOUNT_ID is required"),
  R2_ACCESS_KEY_ID: z.string().min(1, "R2_ACCESS_KEY_ID is required"),
  R2_SECRET_ACCESS_KEY: z.string().min(1, "R2_SECRET_ACCESS_KEY is required"),
  R2_BUCKET_NAME: z.string().min(1, "R2_BUCKET_NAME is required"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Read a single required server variable. Throws a clear error if it is missing. */
export function requireEnv<K extends keyof ServerEnv>(key: K): ServerEnv[K] {
  const result = serverEnvSchema.shape[key].safeParse(process.env[key]);
  if (!result.success) {
    throw new Error(
      `Environment variable ${key} is missing or invalid. Check .env.local (see .env.example).`,
    );
  }
  return result.data as ServerEnv[K];
}
