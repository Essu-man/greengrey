"use server";

import { prisma } from "@/lib/db/prisma";
import { RoomStatus, RoomType } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { requireActionSession, assertBranchAccess } from "@/lib/auth/session";
import { roomSchema } from "@/lib/validations";

export async function createRoom(data: {
  branchId: string;
  roomNumber: string;
  name: string;
  type: RoomType;
  basePrice: number;
  capacity: number;
  description: string;
  amenities: string[];
  photos: string[];
}) {
  try {
    const session = await requireActionSession("MANAGE_ROOMS");

    const parsed = roomSchema.safeParse({
      ...data,
      basePrice: Number(data.basePrice),
      capacity: Number(data.capacity),
    });

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid room details",
      };
    }

    const input = parsed.data;
    assertBranchAccess(session, input.branchId);

    const existing = await prisma.room.findUnique({
      where: {
        branchId_roomNumber: {
          branchId: input.branchId,
          roomNumber: input.roomNumber,
        },
      },
    });

    if (existing) {
      return {
        success: false,
        error: "A room with this room number already exists in this branch",
      };
    }

    const room = await prisma.$transaction(async (tx) => {
      const created = await tx.room.create({
        data: {
          branchId: input.branchId,
          roomNumber: input.roomNumber.trim(),
          name: input.name.trim(),
          type: input.type,
          basePrice: input.basePrice,
          capacity: input.capacity,
          description: input.description.trim(),
          amenities: JSON.stringify(input.amenities),
          photos: JSON.stringify(input.photos),
          status: "CLEAN",
          isActive: true,
        },
      });

      await tx.auditLog.create({
        data: {
          staffId: session.id,
          action: "CREATE_ROOM",
          entity: "Room",
          entityId: created.id,
          newValue: `Room #${created.roomNumber} (${created.name})`,
        },
      });

      return created;
    });

    revalidatePath("/dashboard/rooms");
    revalidatePath("/rooms");
    return { success: true, room };
  } catch (error) {
    console.error("Error creating room:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create room",
    };
  }
}

export async function updateRoom(
  roomId: string,
  data: {
    name?: string;
    type?: RoomType;
    basePrice?: number;
    capacity?: number;
    description?: string;
    amenities?: string[];
    photos?: string[];
    status?: RoomStatus;
    isActive?: boolean;
  }
) {
  try {
    const session = await requireActionSession("MANAGE_ROOMS");

    const existing = await prisma.room.findUnique({ where: { id: roomId } });
    if (!existing) {
      return { success: false, error: "Room not found" };
    }
    assertBranchAccess(session, existing.branchId);

    if (data.basePrice !== undefined && data.basePrice <= 0) {
      return { success: false, error: "Base price must be greater than 0" };
    }
    if (data.capacity !== undefined && (data.capacity < 1 || data.capacity > 10)) {
      return { success: false, error: "Capacity must be between 1 and 10" };
    }

    const updateData: Record<string, unknown> = { ...data };
    if (data.amenities) updateData.amenities = JSON.stringify(data.amenities);
    if (data.photos) updateData.photos = JSON.stringify(data.photos);

    const room = await prisma.$transaction(async (tx) => {
      const updated = await tx.room.update({
        where: { id: roomId },
        data: updateData,
      });

      await tx.auditLog.create({
        data: {
          staffId: session.id,
          action: "UPDATE_ROOM",
          entity: "Room",
          entityId: roomId,
          newValue: `Updated Room #${updated.roomNumber}`,
        },
      });

      return updated;
    });

    revalidatePath("/dashboard/rooms");
    revalidatePath("/rooms");
    return { success: true, room };
  } catch (error) {
    console.error("Error updating room:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update room",
    };
  }
}
