import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { setSessionCookies, verifyPassword } from "@/lib/auth/session";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIpFromHeaders(req.headers);
    const rate = checkRateLimit(`login:${clientIp}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many login attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { email, password } = body as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required" },
        { status: 400 }
      );
    }

    const staff = await prisma.staff.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { branch: { select: { name: true } } },
    });

    if (!staff || !staff.isActive) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials or inactive account" },
        { status: 401 }
      );
    }

    const validPassword = await verifyPassword(password, staff.passwordHash);
    if (!validPassword) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password" },
        { status: 401 }
      );
    }

    await setSessionCookies(staff.id);

    return NextResponse.json({
      success: true,
      authMode: "neon",
      user: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        branchId: staff.branchId,
        branchName: staff.branch?.name || "All Branches",
      },
    });
  } catch (error) {
    console.error("Auth login error:", error);
    return NextResponse.json(
      { success: false, error: "Server authentication error" },
      { status: 500 }
    );
  }
}
