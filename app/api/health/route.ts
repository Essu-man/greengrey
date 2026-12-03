import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const branchCount = await prisma.branch.count();
    const roomCount = await prisma.room.count();
    return NextResponse.json({
      ok: true,
      database: "postgresql",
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
