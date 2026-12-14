import { PrismaClient } from "@prisma/client";
const globalDb = globalThis as unknown as { balamPrisma?: PrismaClient };
export function bookingDb() {
  if (!globalDb.balamPrisma) globalDb.balamPrisma = new PrismaClient();
  return globalDb.balamPrisma;
}
