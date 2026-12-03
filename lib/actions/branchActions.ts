"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { requireActionSession } from "@/lib/auth/session";

export async function updateBranchDetails(
  branchId: string,
  data: {
    name: string;
    location: string;
    address: string;
    phone: string;
    email: string;
    description: string;
    heroImage: string;
    checkInTime: string;
    checkOutTime: string;
  }
) {
  try {
    const session = await requireActionSession("MANAGE_SETTINGS");

    const existing = await prisma.branch.findUnique({ where: { id: branchId } });
    if (!existing) {
      return { success: false, error: "Branch not found" };
    }

    if (!data.name.trim() || !data.location.trim() || !data.address.trim()) {
      return { success: false, error: "Branch name, location, and address are required" };
    }

    await prisma.$transaction([
      prisma.branch.update({
        where: { id: branchId },
        data: {
          name: data.name.trim(),
          location: data.location.trim(),
          address: data.address.trim(),
          phone: data.phone.trim(),
          email: data.email.trim(),
          description: data.description.trim(),
          heroImage: data.heroImage.trim() || existing.heroImage,
          checkInTime: data.checkInTime.trim() || "14:00",
          checkOutTime: data.checkOutTime.trim() || "11:00",
        },
      }),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "UPDATE_BRANCH",
          entity: "Branch",
          entityId: branchId,
          previousValue: existing.name,
          newValue: `${data.name.trim()} (${data.location.trim()})`,
        },
      }),
    ]);

    revalidatePath("/");
    revalidatePath("/rooms");
    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error updating branch details:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update branch details",
    };
  }
}
