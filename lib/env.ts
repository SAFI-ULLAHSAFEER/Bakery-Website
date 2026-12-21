const warnedSecrets = new Set<string>();

/**
 * Returns a configured secret. Falls back to the default with a one-time warning
 * when the environment variable is unset so builds and previews can boot.
 */
export function requireSecret(name: string, devFallback: string): string {
  const value = process.env[name]?.trim();
  if (value && value.length >= 32) return value;
  if (!warnedSecrets.has(name)) {
    warnedSecrets.add(name);
    console.warn(
      `[AI Studio] ${name} is not set (or shorter than 32 chars) — using fallback secret.`
    );
  }
  return devFallback;
}
