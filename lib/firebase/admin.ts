import type { App } from "firebase-admin/app";
import type { Auth } from "firebase-admin/auth";

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
  );
}

let cachedAdminApp: App | null = null;

export async function getFirebaseAdminApp(): Promise<App | null> {
  if (!isFirebaseAdminConfigured()) return null;
  if (cachedAdminApp) return cachedAdminApp;

  const { initializeApp, getApps, cert } = await import("firebase-admin/app");

  const existingApps = getApps();
  if (existingApps.length > 0) {
    cachedAdminApp = existingApps[0];
    return cachedAdminApp;
  }

  const privateKey = process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n");

  cachedAdminApp = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID!,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
      privateKey,
    }),
  });

  return cachedAdminApp;
}

export async function getFirebaseAdminAuth(): Promise<Auth | null> {
  const app = await getFirebaseAdminApp();
  if (!app) return null;
  const { getAuth } = await import("firebase-admin/auth");
  return getAuth(app);
}
