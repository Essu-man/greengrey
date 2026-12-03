"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { requireActionSession } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email";

export interface SystemSettings {
  currency: string;
  checkInTime: string;
  checkOutTime: string;
  autoEmail: boolean;
}

const DEFAULT_SETTINGS: SystemSettings = {
  currency: "GHS",
  checkInTime: "14:00",
  checkOutTime: "11:00",
  autoEmail: true,
};

export async function getSystemSettings(): Promise<SystemSettings> {
  try {
    const items = await prisma.cmsContent.findMany({
      where: { section: "SETTINGS" },
    });

    const map = new Map(items.map((item) => [item.key, item.content]));

    return {
      currency: map.get("setting_currency") || DEFAULT_SETTINGS.currency,
      checkInTime: map.get("setting_check_in_time") || DEFAULT_SETTINGS.checkInTime,
      checkOutTime: map.get("setting_check_out_time") || DEFAULT_SETTINGS.checkOutTime,
      autoEmail:
        map.has("setting_auto_email")
          ? map.get("setting_auto_email") === "true"
          : DEFAULT_SETTINGS.autoEmail,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSystemSettings(data: SystemSettings) {
  try {
    const session = await requireActionSession("MANAGE_SETTINGS");

    const currency = (data.currency || "GHS").trim().toUpperCase().slice(0, 5);
    const checkInTime = (data.checkInTime || "14:00").trim();
    const checkOutTime = (data.checkOutTime || "11:00").trim();
    const autoEmail = Boolean(data.autoEmail);

    const entries = [
      { key: "setting_currency", content: currency },
      { key: "setting_check_in_time", content: checkInTime },
      { key: "setting_check_out_time", content: checkOutTime },
      { key: "setting_auto_email", content: String(autoEmail) },
    ];

    await prisma.$transaction([
      ...entries.map((entry) =>
        prisma.cmsContent.upsert({
          where: { key: entry.key },
          update: { content: entry.content, section: "SETTINGS" },
          create: { key: entry.key, section: "SETTINGS", content: entry.content },
        })
      ),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "UPDATE_SETTINGS",
          entity: "Settings",
          entityId: "system",
          newValue: JSON.stringify({ currency, checkInTime, checkOutTime, autoEmail }),
        },
      }),
    ]);

    revalidatePath("/dashboard/settings");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error saving system settings:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save system settings",
    };
  }
}

export async function sendTestSmtpEmail(recipientEmail: string) {
  try {
    await requireActionSession("MANAGE_SETTINGS");

    const trimmed = recipientEmail.trim();
    if (!trimmed || !trimmed.includes("@")) {
      return { success: false, error: "Please enter a valid recipient email address" };
    }

    const res = await sendEmail({
      to: trimmed,
      subject: "GreenGray Guest House — SMTP Test Email",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #F7F7F4; padding: 24px; border-radius: 8px;">
          <div style="background: #24332F; color: #FFFFFF; padding: 18px; border-radius: 6px; text-align: center;">
            <h1 style="margin: 0; font-size: 20px;">GREENGRAY GUEST HOUSE</h1>
            <p style="margin: 4px 0 0 0; color: #B79A68; font-size: 12px;">SMTP Delivery Verification</p>
          </div>
          <div style="background: #FFFFFF; padding: 20px; margin-top: 16px; border-radius: 6px; border: 1px solid #E2E6E2;">
            <h2 style="color: #236940; margin-top: 0;">SMTP Test Successful!</h2>
            <p>Your SMTP email configuration for Kumasi &amp; Kwabenya (Accra) is working properly.</p>
            <p style="font-size: 12px; color: #52635D;">Sent at: ${new Date().toUTCString()}</p>
          </div>
        </div>
      `,
    });

    if (!res.success) {
      return { success: false, error: res.error || "SMTP send failed" };
    }

    return {
      success: true,
      simulated: Boolean(res.simulated),
      message: res.simulated
        ? "Simulated email logged to server console (set real SMTP_USER & SMTP_PASSWORD in .env to send live)."
        : `Live test email sent to ${trimmed}!`,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to send test email",
    };
  }
}
