/** How long before the booked collect time a ticket may be released to the kitchen. */
export const PREP_LEAD_MS = 60 * 60 * 1000;

export type PrepWindow = {
  /** Still too early to start this ticket. */
  locked: boolean;
  /** When the ticket becomes actionable, or null when it was never booked ahead. */
  opensAt: Date | null;
  dueAt: Date | null;
};

/**
 * A booked order must not be cooked hours before the customer arrives, so the
 * board holds it until one hour before the collect time. Orders taken for now
 * are never held, and a ticket already released stays released so it can finish.
 */
export function prepWindowFor(order: { scheduledFor: Date | null }, now: Date = new Date()): PrepWindow {
  const dueAt = order.scheduledFor ?? null;
  if (!dueAt) return { locked: false, opensAt: null, dueAt: null };
  const opensAt = new Date(dueAt.getTime() - PREP_LEAD_MS);
  return { locked: now.getTime() < opensAt.getTime(), opensAt, dueAt };
}

/** "in 2h 05m" — how long until a held ticket opens. */
export function prepCountdown(opensAt: Date, now: Date = new Date()) {
  const minutes = Math.max(0, Math.round((opensAt.getTime() - now.getTime()) / 60000));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (minutes < 60) return `in ${minutes} min`;
  if (hours < 24) return `in ${hours}h ${String(rest).padStart(2, "0")}m`;
  return `in ${Math.floor(hours / 24)}d ${hours % 24}h`;
}
