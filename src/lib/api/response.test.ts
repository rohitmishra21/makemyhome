/**
 * @jest-environment node
 */
import { z } from "zod";
import { errors } from "@/lib/api/errors";
import { errorResponse, withApiErrors } from "@/lib/api/response";
import { pageMeta } from "@/lib/api/query";

describe("errorResponse", () => {
  it("returns an ApiError with its code and status", async () => {
    const res = errorResponse(errors.noProject());
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: { code: "NO_PROJECT", message: "Create your home project to get started" },
    });
  });

  it("turns a Zod error into VALIDATION_ERROR with field messages", async () => {
    const schema = z.object({ amountPaise: z.number({ error: "Amount is required" }) });
    const result = schema.safeParse({});
    const res = errorResponse(result.error);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "Please fix the highlighted fields",
        fields: { amountPaise: "Amount is required" },
      },
    });
  });

  it("turns a duplicate-key error into CONFLICT", async () => {
    const dup = Object.assign(new Error("E11000 duplicate key"), { code: 11000 });
    const res = errorResponse(dup);
    expect(res.status).toBe(409);
    expect((await res.json()).error.code).toBe("CONFLICT");
  });

  it("hides unexpected error details from the user", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = errorResponse(new Error("connection string leaked here"));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error.code).toBe("SERVER_ERROR");
    expect(JSON.stringify(body)).not.toContain("leaked");
    spy.mockRestore();
  });
});

describe("withApiErrors", () => {
  it("catches errors thrown by a route handler", async () => {
    const handler = withApiErrors(async () => {
      throw errors.forbidden();
    });
    const res = await handler(new Request("http://localhost/api/x"), {});
    expect(res.status).toBe(403);
  });
});

describe("pageMeta", () => {
  it("calculates total pages", () => {
    expect(pageMeta(1, 20, 134)).toEqual({ page: 1, limit: 20, total: 134, totalPages: 7 });
  });
});
