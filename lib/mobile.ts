export function normalizeMobile(raw: string) {
  const digits = raw.replace(/\D/g, "");
  let local = digits;
  if (local.startsWith("230")) local = local.slice(3);
  if (local.startsWith("0")) local = local.slice(1);
  if (local.length !== 8) return null;
  return `+230${local}`;
}
