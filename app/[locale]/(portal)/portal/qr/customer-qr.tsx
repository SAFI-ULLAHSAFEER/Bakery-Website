"use client";

import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { RefreshCw, ShieldCheck } from "lucide-react";

export function CustomerQr({
  copy,
}: {
  copy: { qrText: string; qrExpires: string; qrError: string; qrEyebrow: string };
}) {
  const [token, setToken] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(60);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/qr/token", { cache: "no-store" });
      if (!response.ok) throw new Error(copy.qrError);
      const data = (await response.json()) as { token: string; refreshIn: number };
      setToken(data.token);
      setSeconds(data.refreshIn || 60);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.qrError);
    }
  }, [copy.qrError]);

  useEffect(() => {
    const kickoff = window.setTimeout(() => void load(), 0);
    const refresh = window.setInterval(() => void load(), 60_000);
    const tick = window.setInterval(() => setSeconds((value) => (value <= 1 ? 60 : value - 1)), 1000);
    return () => {
      window.clearTimeout(kickoff);
      window.clearInterval(refresh);
      window.clearInterval(tick);
    };
  }, [load]);

  return (
    <div className="mx-auto max-w-md rounded-[2rem] border border-ink/10 bg-white/80 p-7 text-center shadow-[var(--shadow-soft)]">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink/60">{copy.qrEyebrow}</p>
      <div className="mx-auto mt-5 flex min-h-[240px] w-fit items-center justify-center rounded-3xl bg-white p-4 shadow-inner">
        {token ? (
          <QRCodeSVG value={token} size={220} level="M" marginSize={1} fgColor="#1A1614" bgColor="#FFFFFF" />
        ) : error ? (
          <p className="px-6 text-sm text-pomegranate">{error}</p>
        ) : (
          <RefreshCw className="h-8 w-8 animate-spin text-ink/65" />
        )}
      </div>
      <p className="mt-4 font-mono text-xs text-ink/60" dir="ltr">{token ?? "SBA1.…"}</p>
      <p className="mt-4 text-sm leading-relaxed text-ink/65">{copy.qrText}</p>
      <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-olive/10 px-3 py-1 text-xs font-semibold text-olive">
        <ShieldCheck className="h-3.5 w-3.5" />
        {copy.qrExpires.replace("{seconds}", String(seconds))}
      </p>
    </div>
  );
}
