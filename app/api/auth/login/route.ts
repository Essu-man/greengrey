import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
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
    const { email, password, idToken } = body as {
      email?: string;
      password?: string;
      idToken?: string;
    };

    const adminAuth = await getFirebaseAdminAuth();

    // Path A: Firebase ID Token authentication (when Firebase Admin SDK is configured)
    if (idToken) {
      if (!adminAuth) {
        return NextResponse.json(
          { success: false, error: "Firebase Admin SDK is not configured on the server" },
          { status: 500 }
        );
      }

      let decodedEmail: string | undefined;
      try {
        const decoded = await adminAuth.verifyIdToken(idToken);
        decodedEmail = decoded.email;
      } catch {
        return NextResponse.json(
          { success: false, error: "Invalid or expired Firebase authentication token" },
          { status: 401 }
        );
      }

      if (!decodedEmail) {
        return NextResponse.json(
          { success: false, error: "Firebase account does not have an email address" },
          { status: 401 }
        );
      }

      const staff = await prisma.staff.findUnique({
        where: { email: decodedEmail.toLowerCase().trim() },
        include: { branch: { select: { name: true } } },
      });

      if (!staff || !staff.isActive) {
        return NextResponse.json(
          { success: false, error: "No active staff account found for this Firebase user" },
          { status: 403 }
        );
      }

      await setSessionCookies(staff.id, idToken);

      return NextResponse.json({
        success: true,
        authMode: "firebase",
        user: {
          id: staff.id,
          name: staff.name,
          email: staff.email,
          role: staff.role,
          branchId: staff.branchId,
          branchName: staff.branch?.name || "All Branches",
        },
      });
    }

    // Path B: Email + Password authentication (hashed with bcrypt; dev fallback when Firebase keys aren't set)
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
      authMode: "local",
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
