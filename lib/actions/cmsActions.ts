"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";

export async function updateCmsContent(items: { key: string; section: string; content: string }[]) {
  try {
    for (const item of items) {
      await prisma.cmsContent.upsert({
        where: { key: item.key },
        update: { content: item.content, section: item.section },
        create: { key: item.key, section: item.section, content: item.content },
      });
    }

    revalidatePath("/");
    revalidatePath("/dashboard/cms");
    return { success: true };
  } catch (error) {
    console.error("Error updating CMS content:", error);
    return { success: false, error: "Failed to save CMS updates" };
  }
}

export async function getCmsContent(key: string, fallback: string = ""): Promise<string> {
  try {
    const item = await prisma.cmsContent.findUnique({ where: { key } });
    return item ? item.content : fallback;
  } catch (error) {
    return fallback;
  }
}
