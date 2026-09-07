"use server";

import { prisma } from "@/lib/db/prisma";
import { RoomStatus, RoomType } from "@/lib/types";
import { revalidatePath } from "next/cache";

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
    const existing = await prisma.room.findUnique({
      where: {
        branchId_roomNumber: {
          branchId: data.branchId,
          roomNumber: data.roomNumber,
        },
      },
    });

    if (existing) {
      return { success: false, error: "A room with this room number already exists in this branch" };
    }

    const room = await prisma.room.create({
      data: {
        branchId: data.branchId,
        roomNumber: data.roomNumber,
        name: data.name,
        type: data.type,
        basePrice: data.basePrice,
        capacity: data.capacity,
        description: data.description,
        amenities: JSON.stringify(data.amenities),
        photos: JSON.stringify(data.photos),
        status: "CLEAN",
        isActive: true,
      },
    });

    revalidatePath("/dashboard/rooms");
    revalidatePath("/rooms");
    return { success: true, room };
  } catch (error) {
    console.error("Error creating room:", error);
    return { success: false, error: "Failed to create room" };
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
    const updateData: Record<string, unknown> = { ...data };
    if (data.amenities) updateData.amenities = JSON.stringify(data.amenities);
    if (data.photos) updateData.photos = JSON.stringify(data.photos);

    const room = await prisma.room.update({
      where: { id: roomId },
      data: updateData,
    });

    revalidatePath("/dashboard/rooms");
    revalidatePath("/rooms");
    return { success: true, room };
  } catch (error) {
    console.error("Error updating room:", error);
    return { success: false, error: "Failed to update room" };
  }
}
