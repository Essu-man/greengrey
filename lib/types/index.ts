export type Role = "FRONT_DESK" | "BRANCH_MANAGER" | "ADMIN";
export type RoomStatus = "CLEAN" | "DIRTY" | "NEEDS_MAINTENANCE";
export type RoomType = "STANDARD" | "DELUXE" | "EXECUTIVE" | "SUITE";
export type BookingRequestStatus = "PENDING" | "APPROVED" | "DECLINED";
export type BookingStatus = "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED";
export type BookingSource = "ONLINE" | "WALK_IN";
export type PaymentMethod = "PAYSTACK" | "CASH" | "MOBILE_MONEY" | "CARD" | "OTHER";
export type PaymentStatus = "PENDING" | "SUCCESSFUL" | "FAILED" | "CANCELLED" | "REFUNDED";
