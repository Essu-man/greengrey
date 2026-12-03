import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import {
  PERMISSIONS,
  hasPermission,
  enforceBranchScope,
  type Role,
} from "@/lib/permissions";

export const SESSION_COOKIE_NAME = "gg_session";
export const FIREBASE_SESSION_COOKIE_NAME = "gg_fb_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  branchId: string | null;
  branchName: string;
}

function getSigningSecret(): string {
  const secret = process.env.SESSION_SECRET || process.env.NEXTAUTH_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be configured in production");
  }
  return "greengray-dev-fallback-signing-secret-do-not-use-in-prod";
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, storedHash: string): Promise<boolean> {
  if (!storedHash) return false;
  // Support bcrypt hashes ($2a$, $2b$, $2y$)
  if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
    return bcrypt.compare(plain, storedHash);
  }
  // Legacy plaintext fallback only outside production (for un-reseeded local dev DBs)
  if (process.env.NODE_ENV !== "production") {
    const a = Buffer.from(plain);
    const b = Buffer.from(storedHash);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  return false;
}

interface SignedPayload {
  sub: string;
  exp: number;
}

export function createSignedSessionToken(staffId: string): string {
  const payload: SignedPayload = {
    sub: staffId,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifySignedSessionToken(token: string): SignedPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SignedPayload;
    if (!parsed.sub || typeof parsed.exp !== "number") return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookies(staffId: string, firebaseIdToken?: string): Promise<void> {
  const cookieStore = await cookies();
  const isProd = process.env.NODE_ENV === "production";

  const adminAuth = await getFirebaseAdminAuth();
  if (firebaseIdToken && adminAuth) {
    const fbSessionCookie = await adminAuth.createSessionCookie(firebaseIdToken, {
      expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
    });
    cookieStore.set(FIREBASE_SESSION_COOKIE_NAME, fbSessionCookie, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE_SECONDS,
      path: "/",
    });
  }

  const signedToken = createSignedSessionToken(staffId);
  cookieStore.set(SESSION_COOKIE_NAME, signedToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
}

export async function clearSessionCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(FIREBASE_SESSION_COOKIE_NAME);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const adminAuth = await getFirebaseAdminAuth();

  // 1. Prefer verified Firebase Admin session cookie when Firebase Admin is configured
  const fbCookie = cookieStore.get(FIREBASE_SESSION_COOKIE_NAME)?.value;
  if (fbCookie && adminAuth) {
    try {
      const decoded = await adminAuth.verifySessionCookie(fbCookie, true);
      if (decoded.email) {
        const staff = await prisma.staff.findUnique({
          where: { email: decoded.email },
          include: { branch: { select: { name: true } } },
        });
        if (staff && staff.isActive) {
          return {
            id: staff.id,
            name: staff.name,
            email: staff.email,
            role: staff.role as Role,
            branchId: staff.branchId,
            branchName: staff.branch?.name || "All Branches",
          };
        }
      }
    } catch {
      // Invalid or expired Firebase session cookie — fall through
    }
  }

  // 2. Signed HMAC session cookie (always verified cryptographically + live DB check)
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const verified = verifySignedSessionToken(rawToken);
  if (!verified) return null;

  const staff = await prisma.staff.findUnique({
    where: { id: verified.sub },
    include: { branch: { select: { name: true } } },
  });

  if (!staff || !staff.isActive) return null;

  return {
    id: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role as Role,
    branchId: staff.branchId,
    branchName: staff.branch?.name || "All Branches",
  };
}

/**
 * Use inside Server Components / Pages. Redirects to /login if unauthenticated
 * or to /dashboard if lacking the required permission.
 */
export async function requireSession(
  permission?: keyof typeof PERMISSIONS
): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (permission && !hasPermission(session.role, permission)) {
    redirect("/dashboard");
  }
  return session;
}

/**
 * Use inside Server Actions. Throws an Error so the action can catch and return
 * { success: false, error: ... } cleanly.
 */
export async function requireActionSession(
  permission?: keyof typeof PERMISSIONS
): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized: Please sign in to continue.");
  }
  if (permission && !hasPermission(session.role, permission)) {
    throw new Error("Forbidden: You do not have permission to perform this action.");
  }
  return session;
}

/**
 * Enforces branch scoping: ADMIN can view all branches (null) or filter by a requested branchId;
 * BRANCH_MANAGER and FRONT_DESK are always locked to their assigned branchId.
 */
export function getEffectiveBranchId(
  session: SessionUser,
  requestedBranchId?: string | null
): string | null {
  const cleaned = requestedBranchId && requestedBranchId !== "ALL" ? requestedBranchId : null;
  return enforceBranchScope(session, cleaned);
}

/**
 * Ensures a non-admin staff member cannot mutate entities belonging to another branch.
 */
export function assertBranchAccess(session: SessionUser, targetBranchId: string): void {
  if (session.role === "ADMIN") return;
  if (!session.branchId || session.branchId !== targetBranchId) {
    throw new Error("Forbidden: You can only manage records in your assigned branch.");
  }
}
