import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    const staff = await prisma.staff.findUnique({
      where: { email },
      include: { branch: true },
    });

    if (!staff || !staff.isActive) {
      return NextResponse.json({ success: false, error: "Invalid credentials or inactive account" }, { status: 401 });
    }

    // In mock demo environment check raw match or hash match
    if (staff.passwordHash !== password) {
      return NextResponse.json({ success: false, error: "Invalid email or password" }, { status: 401 });
    }

    const sessionPayload = {
      id: staff.id,
      name: staff.name,
      email: staff.email,
      role: staff.role,
      branchId: staff.branchId,
      branchName: staff.branch?.name || "All Branches",
    };

    const cookieStore = await cookies();
    cookieStore.set("gg_session", JSON.stringify(sessionPayload), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json({ success: true, user: sessionPayload });
  } catch (error) {
    console.error("Auth login error:", error);
    return NextResponse.json({ success: false, error: "Server authentication error" }, { status: 500 });
  }
}
