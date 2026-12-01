import { PrismaClient, OrderStatus, PaymentStatus, UserRole } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaMiddlewareApplied: boolean;
};

const client = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

// Better Auth Prisma adapter bug fix: passes emailVerified: false (boolean)
// instead of null or DateTime. Fix by converting false to null on create and reads.
if (!globalForPrisma.prismaMiddlewareApplied) {
  const extendedClient = client.$extends({
    query: {
      user: {
        create: async ({ args, query }: any) => {
          if (args.data && args.data.emailVerified === false) {
            args.data.emailVerified = null;
          }
          return query(args);
        },
        findUnique: async ({ args, query }: any) => {
          const result = await query(args);
          if (result && result.emailVerified === false) {
            result.emailVerified = null;
          }
          return result;
        },
        findFirst: async ({ args, query }: any) => {
          const result = await query(args);
          if (result && result.emailVerified === false) {
            result.emailVerified = null;
          }
          return result;
        },
      },
    },
  });
  globalForPrisma.prisma = extendedClient as unknown as PrismaClient;
  globalForPrisma.prismaMiddlewareApplied = true;
}

export const prisma = globalForPrisma.prisma ?? client;

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export { OrderStatus, PaymentStatus, UserRole };