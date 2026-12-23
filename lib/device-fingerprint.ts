"use client";

function fnv1a(input: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Lightweight browser fingerprint used only to block repeat welcome-discount
 * claims from the same device/browser (including incognito or proxy switches).
 * The raw value never leaves the browser unhashed; the server stores an HMAC.
 */
export async function getDeviceFingerprint(): Promise<string> {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const parts: string[] = [
      nav.userAgent,
      nav.language,
      (nav.languages ?? []).join(","),
      nav.platform ?? "",
      String(screen.width),
      String(screen.height),
      String(screen.colorDepth),
      String(screen.pixelDepth),
      String(window.devicePixelRatio || 1),
      String(new Date().getTimezoneOffset()),
      Intl.DateTimeFormat().resolvedOptions().timeZone ?? "",
      String(nav.hardwareConcurrency ?? ""),
      String(nav.deviceMemory ?? ""),
      String(nav.maxTouchPoints ?? 0),
    ];

    try {
      const canvas = document.createElement("canvas");
      canvas.width = 220;
      canvas.height = 48;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.textBaseline = "top";
        ctx.font = "16px Arial";
        ctx.fillStyle = "#f3a63f";
        ctx.fillRect(0, 0, 220, 48);
        ctx.fillStyle = "#1a2948";
        ctx.fillText("LAAM·شاورما·5712", 4, 6);
        ctx.strokeStyle = "rgba(227,59,46,0.7)";
        ctx.beginPath();
        ctx.arc(180, 24, 16, 0, Math.PI * 2);
        ctx.stroke();
        parts.push(canvas.toDataURL());
      }
    } catch {
      // Canvas can be blocked by privacy extensions; other signals still participate.
    }

    const source = parts.join("|");
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(source));
      return Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
    }
    return `${fnv1a(source)}${fnv1a(source.split("").reverse().join(""))}`;
  } catch {
    return "";
  }
}
