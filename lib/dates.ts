export const BUSINESS_TZ = "Indian/Mauritius";

const INTL_LOCALES: Record<string, string> = { en: "en-GB", fr: "fr-MU", ar: "ar" };

const dateFmts = new Map<string, Intl.DateTimeFormat>();
const dateTimeFmts = new Map<string, Intl.DateTimeFormat>();
const timeFmts = new Map<string, Intl.DateTimeFormat>();

function intlLocale(locale?: string) {
  return (locale && INTL_LOCALES[locale]) || "en-GB";
}

function dateFmt(locale?: string) {
  const key = intlLocale(locale);
  let fmt = dateFmts.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(key, {
      timeZone: BUSINESS_TZ,
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    dateFmts.set(key, fmt);
  }
  return fmt;
}

function dateTimeFmt(locale?: string) {
  const key = intlLocale(locale);
  let fmt = dateTimeFmts.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(key, {
      timeZone: BUSINESS_TZ,
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    dateTimeFmts.set(key, fmt);
  }
  return fmt;
}

function timeFmt(locale?: string) {
  const key = intlLocale(locale);
  let fmt = timeFmts.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(key, {
      timeZone: BUSINESS_TZ,
      hour: "2-digit",
      minute: "2-digit",
    });
    timeFmts.set(key, fmt);
  }
  return fmt;
}

export function formatDate(date: Date | string | null | undefined, locale?: string) {
  if (!date) return "—";
  return dateFmt(locale).format(new Date(date));
}

export function formatDateTime(date: Date | string | null | undefined, locale?: string) {
  if (!date) return "—";
  return dateTimeFmt(locale).format(new Date(date));
}

export function formatTime(date: Date | string | null | undefined, locale?: string) {
  if (!date) return "—";
  return timeFmt(locale).format(new Date(date));
}

/** Says when an order is due in the words staff and customers actually read. */
export function formatCollectLabel(date: Date, now: Date = new Date(), locale?: string) {
  const time = formatTime(date, locale);
  if (isSameBusinessDay(date, now)) return `today ${time}`;
  if (isSameBusinessDay(date, addDays(now, 1))) return `tomorrow ${time}`;
  return `${formatDate(date, locale)} · ${time}`;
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
