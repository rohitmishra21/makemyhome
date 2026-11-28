import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError, type FieldErrors } from "@/lib/api/errors";
import type { PageMeta } from "@/lib/api/query";

/** Success, single record: `{ data }` (API Design §1.1). */
export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status });
}

/** POST success: 201 with the created record. */
export function created<T>(data: T): NextResponse {
  return ok(data, 201);
}

/** Success, list: `{ data, meta }`. */
export function paginated<T>(data: T[], meta: PageMeta): NextResponse {
  return NextResponse.json({ data, meta });
}

/** Soft delete success: `{ data: { id, deleted: true } }`. */
export function deleted(id: string): NextResponse {
  return ok({ id, deleted: true });
}

function errorBody(code: string, message: string, fields?: FieldErrors) {
  return { error: fields ? { code, message, fields } : { code, message } };
}

/** First message per field, keyed by dotted path (e.g. "material.quantity"). */
function zodFields(error: ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "_";
    fields[key] ??= issue.message;
  }
  return fields;
}

type MongooseValidationError = Error & { errors: Record<string, { message: string }> };
type MongoServerError = Error & { code?: number };

/**
 * Turn any thrown value into the API error format. Unexpected errors are logged
 * (Vercel Logs) and returned as a generic SERVER_ERROR — details never reach the user.
 */
export function errorResponse(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json(errorBody(error.code, error.message, error.fields), {
      status: error.status,
    });
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      errorBody("VALIDATION_ERROR", "Please fix the highlighted fields", zodFields(error)),
      { status: 400 },
    );
  }
  if (error instanceof Error && error.name === "ValidationError" && "errors" in error) {
    const fields: FieldErrors = {};
    for (const [path, e] of Object.entries((error as MongooseValidationError).errors)) {
      fields[path] = e.message;
    }
    return NextResponse.json(
      errorBody("VALIDATION_ERROR", "Please fix the highlighted fields", fields),
      { status: 400 },
    );
  }
  if (error instanceof Error && (error as MongoServerError).code === 11000) {
    return NextResponse.json(errorBody("CONFLICT", "This record already exists"), { status: 409 });
  }

  console.error("[api] Unexpected error", error);
  return NextResponse.json(errorBody("SERVER_ERROR", "Something went wrong. Please try again."), {
    status: 500,
  });
}

/** Wrap a Route Handler so every thrown error becomes a proper API error response. */
export function withApiErrors<Ctx>(
  handler: (request: Request, context: Ctx) => Promise<Response>,
): (request: Request, context: Ctx) => Promise<Response> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return errorResponse(error);
    }
  };
}
