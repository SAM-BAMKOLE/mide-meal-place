import type { Decimal } from "@prisma/client/runtime/library";

/**
 * Recursively converts Prisma Decimal objects to numbers and strips all
 * non-serializable properties so data can be safely passed from Server
 * Components to Client Components.
 */
export function serializePrisma<T>(data: T): T {
  return JSON.parse(
    JSON.stringify(data, (_key, value) => {
      // Convert Prisma Decimal objects to numbers
      if (value !== null && typeof value === "object" && value.constructor?.name === "Decimal") {
        return (value as unknown as { toNumber: () => number }).toNumber();
      }
      return value;
    }),
  ) as T;
}
