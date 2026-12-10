export const BUSINESS_TZ = "Indian/Mauritius";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: BUSINESS_TZ,
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: BUSINESS_TZ,
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: BUSINESS_TZ,
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return dateFmt.format(new Date(date));
}

export function formatDateTime(date: Date | string | null | undefined) {
  if (!date) return "—";
  return dateTimeFmt.format(new Date(date));
}

export function formatTime(date: Date | string | null | undefined) {
  if (!date) return "—";
  return timeFmt.format(new Date(date));
}

export function businessNow() {
  return new Date();
}

export function businessDateParts(date: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return { year: Number(map.year), month: Number(map.month), day: Number(map.day) };
}

export function monthKey(date: Date = new Date()) {
  const { year, month } = businessDateParts(date);
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function inDaysISODate(days: number) {
  return addDays(new Date(), days).toISOString().slice(0, 10);
}

export function startOfBusinessDay(date: Date = new Date()) {
  const { year, month, day } = businessDateParts(date);
  return new Date(Date.UTC(year, month - 1, day, -4, 0, 0));
}

export function isSameBusinessDay(a: Date, b: Date) {
  const pa = businessDateParts(a);
  const pb = businessDateParts(b);
  return pa.year === pb.year && pa.month === pb.month && pa.day === pb.day;
}

export function ageFromBirthDate(birthDate: Date | null | undefined) {
  if (!birthDate) return null;
  const now = businessDateParts();
  const b = businessDateParts(birthDate);
  let age = now.year - b.year;
  if (now.month < b.month || (now.month === b.month && now.day < b.day)) age--;
  return age;
}

export function isBirthdayToday(birthDate: Date | null | undefined) {
  if (!birthDate) return false;
  const now = businessDateParts();
  const b = businessDateParts(birthDate);
  return now.month === b.month && now.day === b.day;
}
