import type { CurrentStaff } from "@/lib/auth/session";

export const PERMISSIONS = {
  pos: "pos",
  kitchen: "kitchen",
  orders: "orders",
  ordersRefund: "orders.refund",
  catalogManage: "catalog.manage",
  customers: "customers",
  customersManage: "customers.manage",
  rewardsRedeem: "rewards.redeem",
  rewardsManage: "rewards.manage",
  couponsManage: "coupons.manage",
  campaignsManage: "campaigns.manage",
  reportsView: "reports.view",
  staffManage: "staff.manage",
  branchesManage: "branches.manage",
  settingsManage: "settings.manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS] | "all";

export function permissionList(staff: NonNullable<CurrentStaff>): string[] {
  const raw = staff.permissions;
  if (Array.isArray(raw)) return raw.filter((p): p is string => typeof p === "string");
  return [];
}

export function can(staff: NonNullable<CurrentStaff> | null, permission: Permission) {
  if (!staff) return false;
  if (staff.role === "OWNER") return true;
  const perms = permissionList(staff);
  return perms.includes("all") || perms.includes(permission);
}

export function canAny(staff: NonNullable<CurrentStaff> | null, permissions: Permission[]) {
  return permissions.some((p) => can(staff, p));
}

export const STAFF_NAV = [
  { key: "dashboard", href: "/admin", permission: "reports.view" as Permission, label: "Dashboard" },
  { key: "pos", href: "/staff/pos", permission: "pos" as Permission, label: "Till (POS)" },
  { key: "kitchen", href: "/staff/kitchen", permission: "kitchen" as Permission, label: "Kitchen" },
  { key: "orders", href: "/admin/orders", permission: "orders" as Permission, label: "Orders" },
  { key: "products", href: "/admin/products", permission: "catalog.manage" as Permission, label: "Products & menu" },
  { key: "customers", href: "/admin/customers", permission: "customers" as Permission, label: "Customers" },
  { key: "rewards", href: "/admin/rewards", permission: "rewards.manage" as Permission, label: "Rewards" },
  { key: "coupons", href: "/admin/coupons", permission: "coupons.manage" as Permission, label: "Coupons" },
  { key: "campaigns", href: "/admin/campaigns", permission: "campaigns.manage" as Permission, label: "Campaigns" },
  { key: "qr", href: "/admin/qr", permission: "customers" as Permission, label: "Signup QR codes" },
  { key: "reports", href: "/admin/reports", permission: "reports.view" as Permission, label: "Reports" },
  { key: "staff", href: "/admin/staff", permission: "staff.manage" as Permission, label: "Staff & logins" },
  { key: "branches", href: "/admin/branches", permission: "branches.manage" as Permission, label: "Branches" },
  { key: "outbox", href: "/admin/outbox", permission: "campaigns.manage" as Permission, label: "Message outbox" },
  { key: "settings", href: "/admin/settings", permission: "settings.manage" as Permission, label: "Store settings" },
  { key: "security", href: "/admin/security", permission: "staff.manage" as Permission, label: "Security & 2FA" },
];
