const isProduction = process.env.NODE_ENV === "production";

/**
 * Returns a required secret. In production a missing/weak secret is a hard
 * failure so the app can never silently sign sessions or QR codes with a
 * publicly known development fallback.
 */
export function requireSecret(name: string, devFallback: string): string {
  const value = process.env[name]?.trim();
  if (value && value.length >= 32) return value;
  if (isProduction) {
    throw new Error(
      `${name} must be set to a strong value (at least 32 characters) in production. Refusing to start with an insecure default.`
    );
  }
  return devFallback;
}
