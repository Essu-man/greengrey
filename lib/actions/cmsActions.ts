"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { requireActionSession } from "@/lib/auth/session";

export async function updateCmsContent(
  items: { key: string; section: string; content: string }[]
) {
  try {
    const session = await requireActionSession("MANAGE_CMS");

    await prisma.$transaction([
      ...items.map((item) =>
        prisma.cmsContent.upsert({
          where: { key: item.key },
          update: { content: item.content.trim(), section: item.section },
          create: { key: item.key, section: item.section, content: item.content.trim() },
        })
      ),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "UPDATE_CMS",
          entity: "CmsContent",
          entityId: "cms",
          newValue: `Updated keys: ${items.map((i) => i.key).join(", ")}`,
        },
      }),
    ]);

    revalidatePath("/");
    revalidatePath("/dashboard/cms");
    return { success: true };
  } catch (error) {
    console.error("Error updating CMS content:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save CMS updates",
    };
  }
}

export async function getCmsContent(key: string, fallback: string = ""): Promise<string> {
  try {
    const item = await prisma.cmsContent.findUnique({ where: { key } });
    return item ? item.content : fallback;
  } catch {
    return fallback;
  }
}

export async function getAllCmsContentMap(): Promise<Record<string, string>> {
  try {
    const items = await prisma.cmsContent.findMany({
      where: { section: { in: ["HERO", "ABOUT", "POLICIES"] } },
    });
    return Object.fromEntries(items.map((item) => [item.key, item.content]));
  } catch {
    return {};
  }
}
