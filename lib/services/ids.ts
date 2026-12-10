import crypto from "node:crypto";

export function orderNo(prefix: string, date = new Date()) {
  const yy = String(date.getFullYear()).slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${prefix}-${yy}${mm}${dd}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

export function rewardCode(prefix: "R" | "W" | "B" | "P") {
  return `SBA-${prefix}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export function publicId() {
  return `c_${crypto.randomBytes(6).toString("hex")}`;
}

export function referralCode() {
  return `SBA-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}
