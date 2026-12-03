import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cwd = process.cwd();
    const prismaDbPath = path.join(/*turbopackIgnore: true*/ cwd, "prisma", "dev.db");
    const tmpDbPath = "/tmp/greengray-dev.db";
    const branchCount = await prisma.branch.count();
    const roomCount = await prisma.room.count();
    return NextResponse.json({
      ok: true,
      vercel: Boolean(process.env.VERCEL),
      hasBundledDb: fs.existsSync(/*turbopackIgnore: true*/ prismaDbPath),
      hasTmpDb: fs.existsSync(tmpDbPath),
      branchCount,
      roomCount,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
}
