import { NextRequest, NextResponse } from "next/server";
import type { z } from "zod";

type ParseResult<T> = { data: T; error?: never } | { data?: never; error: NextResponse };

/** Reads and validates a JSON body, answering 400 with a readable message if it's wrong. */
export async function parseBody<T extends z.ZodType>(
  request: NextRequest,
  schema: T,
): Promise<ParseResult<z.infer<T>>> {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return { error: NextResponse.json({ error: "Invalid JSON" }, { status: 400 }) };
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue.path.join(".");
    return {
      error: NextResponse.json({ error: field ? `${field}: ${issue.message}` : issue.message }, { status: 400 }),
    };
  }

  return { data: result.data };
}

/** Prisma error code for a record that other records still depend on, or that doesn't exist. */
export function prismaCode(error: unknown): string | undefined {
  return typeof error === "object" && error !== null && "code" in error
    ? String((error as { code: unknown }).code)
    : undefined;
}
