import { z } from "zod";

export const bookingRequestSchema = z.object({
  branchId: z.string().min(1, "Branch selection is required"),
  roomType: z.enum(["STANDARD", "DELUXE", "EXECUTIVE", "SUITE"]),
  checkInDate: z.string().min(1, "Check-in date is required"),
  checkOutDate: z.string().min(1, "Check-out date is required"),
  guestsCount: z.number().min(1, "At least 1 guest required").max(6, "Max 6 guests per room"),
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email address is required"),
  phone: z.string().min(8, "Valid phone number is required"),
});

export const walkInBookingSchema = z.object({
  branchId: z.string().min(1, "Branch is required"),
  roomId: z.string().min(1, "Room assignment is required"),
  checkInDate: z.string().min(1, "Check-in date is required"),
  checkOutDate: z.string().min(1, "Check-out date is required"),
  guestsCount: z.number().min(1).max(6),
  fullName: z.string().min(2, "Guest name is required"),
  email: z.string().email("Guest email is required"),
  phone: z.string().min(8, "Guest phone is required"),
  paymentMethod: z.enum(["CASH", "MOBILE_MONEY", "CARD", "OTHER"]),
  amount: z.number().min(0, "Amount must be positive"),
  notes: z.string().optional(),
});

export const roomSchema = z.object({
  branchId: z.string().min(1, "Branch is required"),
  roomNumber: z.string().min(1, "Room number is required"),
  name: z.string().min(2, "Room name is required"),
  type: z.enum(["STANDARD", "DELUXE", "EXECUTIVE", "SUITE"]),
  basePrice: z.number().positive("Base price must be greater than 0"),
  capacity: z.number().min(1).max(10),
  description: z.string().min(10, "Description must be at least 10 chars"),
  amenities: z.array(z.string()).default([]),
  photos: z.array(z.string()).default([]),
});

export const staffSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["FRONT_DESK", "BRANCH_MANAGER", "ADMIN"]),
  branchId: z.string().optional().nullable(),
});
