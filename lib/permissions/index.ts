export type Role = "FRONT_DESK" | "BRANCH_MANAGER" | "ADMIN";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: Role;
  branchId?: string | null;
}

export const PERMISSIONS = {
  VIEW_DASHBOARD: ["FRONT_DESK", "BRANCH_MANAGER", "ADMIN"] as Role[],
  VIEW_CALENDAR: ["FRONT_DESK", "BRANCH_MANAGER", "ADMIN"] as Role[],
  MANAGE_REQUESTS: ["FRONT_DESK", "BRANCH_MANAGER", "ADMIN"] as Role[],
  MANAGE_BOOKINGS: ["FRONT_DESK", "BRANCH_MANAGER", "ADMIN"] as Role[],
  CREATE_WALK_IN: ["FRONT_DESK", "BRANCH_MANAGER", "ADMIN"] as Role[],
  MANAGE_HOUSEKEEPING: ["FRONT_DESK", "BRANCH_MANAGER", "ADMIN"] as Role[],
  VIEW_GUESTS: ["FRONT_DESK", "BRANCH_MANAGER", "ADMIN"] as Role[],
  VIEW_PAYMENTS: ["FRONT_DESK", "BRANCH_MANAGER", "ADMIN"] as Role[],

  // Restricted Operational Features
  MANAGE_ROOMS: ["BRANCH_MANAGER", "ADMIN"] as Role[],
  MANAGE_CMS: ["BRANCH_MANAGER", "ADMIN"] as Role[],

  // Admin Only Features
  MANAGE_STAFF: ["ADMIN"] as Role[],
  VIEW_REPORTS: ["ADMIN"] as Role[],
  MANAGE_SETTINGS: ["ADMIN"] as Role[],
  SWITCH_BRANCHES: ["ADMIN"] as Role[],
};

export function hasPermission(role: Role, feature: keyof typeof PERMISSIONS): boolean {
  const allowedRoles = PERMISSIONS[feature];
  return allowedRoles ? allowedRoles.includes(role) : false;
}

export function enforceBranchScope(userSession: UserSession, requestedBranchId?: string | null): string | null {
  if (userSession.role === "ADMIN") {
    return requestedBranchId || null; // Null means "All Branches"
  }
  // Front Desk and Branch Manager locked to their assigned branch
  return userSession.branchId || null;
}
