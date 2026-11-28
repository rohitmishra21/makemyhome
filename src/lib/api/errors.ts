/** Error codes and HTTP statuses — API Design §1.2. */
export const ERROR_STATUS = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  NO_PROJECT: 404,
  CONFLICT: 409,
  SERVER_ERROR: 500,
} as const;

export type ErrorCode = keyof typeof ERROR_STATUS;
export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly fields?: FieldErrors,
  ) {
    super(message);
    this.name = "ApiError";
  }

  get status(): number {
    return ERROR_STATUS[this.code];
  }
}

/** Shorthands so route handlers read clearly: `throw errors.notFound("Expense")`. */
export const errors = {
  validation: (fields: FieldErrors, message = "Please fix the highlighted fields") =>
    new ApiError("VALIDATION_ERROR", message, fields),
  unauthorized: () => new ApiError("UNAUTHORIZED", "Please sign in to continue"),
  forbidden: (message = "You do not have access to this") => new ApiError("FORBIDDEN", message),
  notFound: (what = "Record") => new ApiError("NOT_FOUND", `${what} not found`),
  noProject: () => new ApiError("NO_PROJECT", "Create your home project to get started"),
  conflict: (message: string) => new ApiError("CONFLICT", message),
};
