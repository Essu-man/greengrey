"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";

export async function createPricingRule(data: {
  branchId?: string;
  name: string;
  roomType?: "STANDARD" | "DELUXE" | "EXECUTIVE" | "SUITE";
  multiplier: number;
  weekendOnly: boolean;
}) {
  try {
    const rule = await prisma.pricingRule.create({
      data: {
        branchId: data.branchId || null,
        name: data.name,
        roomType: data.roomType || null,
        multiplier: data.multiplier,
        weekendOnly: data.weekendOnly,
        isActive: true,
      },
    });

    revalidatePath("/dashboard/settings");
    return { success: true, rule };
  } catch (error) {
    console.error("Error creating pricing rule:", error);
    return { success: false, error: "Failed to save pricing rule" };
  }
}

export async function togglePricingRule(ruleId: string, isActive: boolean) {
  try {
    await prisma.pricingRule.update({
      where: { id: ruleId },
      data: { isActive },
    });

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to toggle rule" };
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
    let nights = 0;

    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      nights++;
      const isWeekend = d.getDay() === 5 || d.getDay() === 6; // Friday or Saturday night
      let nightPrice = params.basePrice;

      for (const rule of rules) {
        if (rule.weekendOnly && !isWeekend) continue;
        if (rule.roomType && rule.roomType !== params.roomType) continue;
        nightPrice *= rule.multiplier;
      }
      totalRate += nightPrice;
    }

    return Math.round(totalRate);
  } catch (error) {
    const start = new Date(params.checkInDate);
    const end = new Date(params.checkOutDate);
    const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)));
    return params.basePrice * nights;
  }
}
