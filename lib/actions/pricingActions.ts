"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { requireActionSession } from "@/lib/auth/session";

export async function createPricingRule(data: {
  branchId?: string | null;
  name: string;
  roomType?: "STANDARD" | "DELUXE" | "EXECUTIVE" | "SUITE" | null;
  multiplier: number;
  weekendOnly: boolean;
  startDate?: string | null;
  endDate?: string | null;
}) {
  try {
    const session = await requireActionSession("MANAGE_SETTINGS");

    if (!data.name || data.name.trim().length < 2) {
      return { success: false, error: "Rule name must be at least 2 characters" };
    }
    if (typeof data.multiplier !== "number" || data.multiplier <= 0 || data.multiplier > 5) {
      return { success: false, error: "Multiplier must be between 0.01 and 5.00" };
    }

    const startDate = data.startDate ? new Date(data.startDate) : null;
    const endDate = data.endDate ? new Date(data.endDate) : null;
    if (startDate && endDate && endDate < startDate) {
      return { success: false, error: "End date must be on or after start date" };
    }

    const rule = await prisma.pricingRule.create({
      data: {
        branchId: data.branchId || null,
        name: data.name.trim(),
        roomType: data.roomType || null,
        multiplier: data.multiplier,
        weekendOnly: data.weekendOnly,
        startDate,
        endDate,
        isActive: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        staffId: session.id,
        action: "CREATE_PRICING_RULE",
        entity: "PricingRule",
        entityId: rule.id,
        newValue: `${rule.name} (x${rule.multiplier})`,
      },
    });

    revalidatePath("/dashboard/settings");
    return { success: true, rule };
  } catch (error) {
    console.error("Error creating pricing rule:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save pricing rule",
    };
  }
}

export async function togglePricingRule(ruleId: string, isActive: boolean) {
  try {
    const session = await requireActionSession("MANAGE_SETTINGS");

    const updated = await prisma.pricingRule.update({
      where: { id: ruleId },
      data: { isActive },
    });

    await prisma.auditLog.create({
      data: {
        staffId: session.id,
        action: "TOGGLE_PRICING_RULE",
        entity: "PricingRule",
        entityId: ruleId,
        newValue: `${updated.name}: ${isActive ? "ACTIVE" : "INACTIVE"}`,
      },
    });

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    console.error("Error toggling pricing rule:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to toggle rule",
    };
  }
}

export async function deletePricingRule(ruleId: string) {
  try {
    const session = await requireActionSession("MANAGE_SETTINGS");

    const existing = await prisma.pricingRule.findUnique({ where: { id: ruleId } });
    if (!existing) {
      return { success: false, error: "Pricing rule not found" };
    }

    await prisma.pricingRule.delete({ where: { id: ruleId } });

    await prisma.auditLog.create({
      data: {
        staffId: session.id,
        action: "DELETE_PRICING_RULE",
        entity: "PricingRule",
        entityId: ruleId,
        previousValue: existing.name,
      },
    });

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    console.error("Error deleting pricing rule:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete pricing rule",
    };
  }
}

export async function calculateDynamicRate(params: {
  basePrice: number;
  branchId: string;
  roomType: string;
  checkInDate: Date | string;
  checkOutDate: Date | string;
}): Promise<number> {
  try {
    const rules = await prisma.pricingRule.findMany({
      where: {
        isActive: true,
        OR: [{ branchId: params.branchId }, { branchId: null }],
      },
    });

    const start = new Date(params.checkInDate);
    const end = new Date(params.checkOutDate);
    let totalRate = 0;

    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      const isWeekend = d.getDay() === 5 || d.getDay() === 6; // Friday or Saturday night
      let nightPrice = params.basePrice;

      for (const rule of rules) {
        if (rule.weekendOnly && !isWeekend) continue;
        if (rule.roomType && rule.roomType !== params.roomType) continue;
        if (rule.startDate && d < new Date(rule.startDate)) continue;
        if (rule.endDate && d > new Date(rule.endDate)) continue;
        nightPrice *= rule.multiplier;
      }
      totalRate += nightPrice;
    }

    if (totalRate <= 0) {
      return Math.round(params.basePrice);
    }

    return Math.round(totalRate);
  } catch {
    const start = new Date(params.checkInDate);
    const end = new Date(params.checkOutDate);
    const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)));
    return Math.round(params.basePrice * nights);
  }
}
