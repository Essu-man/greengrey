"use server";

import { prisma } from "@/lib/db/prisma";
import { Role } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { requireActionSession, hashPassword } from "@/lib/auth/session";
import { staffSchema } from "@/lib/validations";

export async function createStaffAccount(data: {
  name: string;
  email: string;
  password?: string;
  passwordHash?: string;
  role: Role;
  branchId?: string | null;
}) {
  try {
    const session = await requireActionSession("MANAGE_STAFF");

    const plainPassword = data.password ?? data.passwordHash ?? "";
    const parsed = staffSchema.safeParse({
      name: data.name,
      email: data.email,
      password: plainPassword,
      role: data.role,
      branchId: data.role === "ADMIN" ? null : data.branchId,
    });

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid staff account details",
      };
    }

    const input = parsed.data;
    const normalizedEmail = input.email.toLowerCase().trim();

    const existing = await prisma.staff.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return { success: false, error: "A staff account with this email already exists" };
    }

    const hashedPassword = await hashPassword(input.password);

    const staff = await prisma.$transaction(async (tx) => {
      const created = await tx.staff.create({
        data: {
          name: input.name.trim(),
          email: normalizedEmail,
          passwordHash: hashedPassword,
          role: input.role,
          branchId: input.role === "ADMIN" ? null : input.branchId || null,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          branchId: true,
          isActive: true,
        },
      });

      await tx.auditLog.create({
        data: {
          staffId: session.id,
          action: "CREATE_STAFF",
          entity: "Staff",
          entityId: created.id,
          newValue: `${created.name} (${created.role})`,
        },
      });

      return created;
    });

    revalidatePath("/dashboard/staff");
    return { success: true, staff };
  } catch (error) {
    console.error("Error creating staff account:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create staff account",
    };
  }
}

export async function toggleStaffStatus(staffId: string, isActive: boolean) {
  try {
    const session = await requireActionSession("MANAGE_STAFF");

    if (staffId === session.id && !isActive) {
      return { success: false, error: "You cannot deactivate your own admin account" };
    }

    const target = await prisma.staff.findUnique({ where: { id: staffId } });
    if (!target) {
      return { success: false, error: "Staff account not found" };
    }

    await prisma.$transaction([
      prisma.staff.update({
        where: { id: staffId },
        data: { isActive },
      }),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "TOGGLE_STAFF_STATUS",
          entity: "Staff",
          entityId: staffId,
          previousValue: target.isActive ? "ACTIVE" : "INACTIVE",
          newValue: isActive ? "ACTIVE" : "INACTIVE",
        },
      }),
    ]);

    revalidatePath("/dashboard/staff");
    return { success: true };
  } catch (error) {
    console.error("Error toggling staff status:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update staff status",
    };
  }
}
