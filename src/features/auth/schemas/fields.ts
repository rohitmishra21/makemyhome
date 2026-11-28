import { z } from "zod";

/** Trimmed, lower-cased email. Trims before checking, so " a@b.com " is accepted. */
export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));
