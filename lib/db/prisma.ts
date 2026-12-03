import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatabaseUrl(): string | undefined {
  const envUrl = process.env.DATABASE_URL;
  // On Vercel, SQLite bundled in prisma/dev.db must be copied to writable /tmp
  if (process.env.VERCEL && (!envUrl || envUrl.startsWith("file:"))) {
    const tmpDb = "/tmp/greengray-dev.db";
    if (!fs.existsSync(tmpDb)) {
      const candidates = [
        path.join(/*turbopackIgnore: true*/ process.cwd(), "prisma", "dev.db"),
        path.join(/*turbopackIgnore: true*/ process.cwd(), "dev.db"),
      ];
      for (const src of candidates) {
        if (fs.existsSync(/*turbopackIgnore: true*/ src)) {
          fs.copyFileSync(/*turbopackIgnore: true*/ src, tmpDb);
          break;
        }
      }
    }
    const url = `file:${tmpDb}`;
    process.env.DATABASE_URL = url;
    return url;
  }
  return envUrl;
}

const resolvedUrl = resolveDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedUrl ? { datasources: { db: { url: resolvedUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
