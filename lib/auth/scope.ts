import { prisma } from "@/lib/prisma";
import { staffBranchIds, type CurrentStaff } from "@/lib/auth/session";

/**
 * Branch ids a staff member may see. Returns null for owners (unrestricted).
 */
export async function visibleBranchIds(staff: NonNullable<CurrentStaff>): Promise<string[] | null> {
  if (staff.role === "OWNER") return null;
  const branches = await prisma.branch.findMany({ select: { id: true } });
  return staffBranchIds(staff, branches);
}
