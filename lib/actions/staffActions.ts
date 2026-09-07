"use server";

import { prisma } from "@/lib/db/prisma";
import { Role } from "@/lib/types";
import { revalidatePath } from "next/cache";

export async function createStaffAccount(data: {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  branchId?: string | null;
}) {
  try {
    const existing = await prisma.staff.findUnique({ where: { email: data.email } });
    if (existing) {
      return { success: false, error: "A staff account with this email already exists" };
    }

    const staff = await prisma.staff.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role,
        branchId: data.branchId || null,
        isActive: true,
      },
    });

    revalidatePath("/dashboard/staff");
    return { success: true, staff };
  } catch (error) {
    console.error("Error creating staff account:", error);
    return { success: false, error: "Failed to create staff account" };
  }
}

export async function toggleStaffStatus(staffId: string, isActive: boolean) {
  try {
    await prisma.staff.update({
      where: { id: staffId },
      data: { isActive },
    });

    revalidatePath("/dashboard/staff");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to update staff status" };
  }
}
