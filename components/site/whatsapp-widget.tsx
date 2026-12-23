"use client";

import { useEffect, useState } from "react";

const COPY = {
  en: {
    bubbleTitle: "Hungry? Let's talk!",
    bubbleText: "Order, ask about today's specials or find us — we reply on WhatsApp.",
    cta: "Chat on WhatsApp",
    close: "Close chat prompt",
    online: "Online now",
    fast: "We usually reply within minutes",
    message: "Hello LAAM! I'd like to ask about your menu / place an order.",
  },
  fr: {
    bubbleTitle: "Une petite faim ?",
    bubbleText: "Commandez ou posez vos questions — nous répondons sur WhatsApp.",
    cta: "Discuter sur WhatsApp",
    close: "Fermer",
    online: "En ligne",
    fast: "Réponse en quelques minutes",
    message: "Bonjour LAAM ! J'aimerais des informations / passer une commande.",
  },
  ar: {
    bubbleTitle: "جوعان؟",
    bubbleText: "اطلب أو اسأل عن عروض اليوم — نرد عليك عبر واتساب.",
    cta: "تحدث معنا على واتساب",
    close: "إغلاق",
    online: "متصل الآن",
    fast: "نرد عليك خلال دقائق",
    message: "مرحبًا LAAM! أود الاستفسار عن القائمة / تقديم طلب.",
  },
} as const;

function whatsappDigits() {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/[^0-9]/g, "");
  return digits.length >= 8 ? digits : "23057862535";
}

function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className} fill="currentColor">
      <path d="M16.04 3C8.87 3 3.04 8.82 3.04 16c0 2.29.6 4.53 1.73 6.5L3 29l6.68-1.75A13 13 0 0 0 16.04 29C23.2 29 29 23.18 29 16S23.2 3 16.04 3Zm0 23.7c-1.98 0-3.92-.53-5.62-1.54l-.4-.24-3.96 1.04 1.06-3.86-.26-.4A10.68 10.68 0 0 1 5.3 16c0-5.92 4.82-10.73 10.74-10.73S26.76 10.08 26.76 16c0 5.92-4.8 10.7-10.72 10.7Zm5.9-8.02c-.32-.16-1.9-.94-2.2-1.05-.3-.1-.52-.16-.73.16-.22.32-.84 1.05-1.03 1.26-.19.22-.38.24-.7.08-.32-.16-1.36-.5-2.6-1.6-.96-.86-1.6-1.9-1.8-2.22-.18-.32-.02-.5.14-.66.15-.14.32-.38.48-.56.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.56-.08-.16-.73-1.76-1-2.4-.26-.64-.53-.56-.73-.57h-.62c-.22 0-.57.08-.87.4-.3.33-1.14 1.12-1.14 2.72 0 1.6 1.17 3.15 1.33 3.37.16.21 2.3 3.5 5.57 4.92.78.34 1.39.54 1.86.69.78.25 1.5.21 2.06.13.63-.1 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.14-.3-.21-.62-.38Z" />
    </svg>
  );
}

function Mascot({ waving }: { waving: boolean }) {
  return (
    <svg viewBox="0 0 132 148" className="laam-wa-mascot-svg" aria-hidden>
      <defs>
        <linearGradient id="waWrap" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F7E3B5" />
          <stop offset="1" stopColor="#E9C688" />
        </linearGradient>
        <linearGradient id="waHat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#ECE4D6" />
        </linearGradient>
        <linearGradient id="waGreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3DDC84" />
          <stop offset="1" stopColor="#1FAE5A" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx="66" cy="136" rx="34" ry="6" fill="rgba(4,8,18,0.28)" className="laam-wa-shadow" />

      <g className="laam-wa-bob">
        {/* chef hat */}
        <g className="laam-wa-hat">
          <path
            d="M40 40c-9-2-13-12-8-20 4-7 13-9 20-5 3-8 12-12 20-9 6 2 10 7 11 12 8-1 15 5 15 13 0 6-4 10-9 11H40Z"
            fill="url(#waHat)"
            stroke="#D9CDBB"
            strokeWidth="1.5"
          />
          <rect x="42" y="40" width="48" height="9" rx="3.5" fill="#FFFFFF" stroke="#D9CDBB" strokeWidth="1.5" />
        </g>

        {/* wrap body */}
        <path
          d="M34 67c10-9 48-9 62 0l-5 48c-2 10-14 15-26 15s-23-5-25-15l-6-48Z"
          fill="url(#waWrap)"
          stroke="#C8965A"
          strokeWidth="2.5"
        />
        {/* tortilla fold lines */}
        <path d="M43 106c8 6 37 6 45 0" fill="none" stroke="#D7AE73" strokeWidth="2" strokeLinecap="round" />
        <path d="M48 84c4-3 9-3 13 0M71 84c4-3 9-3 13 0" fill="none" stroke="#DDB77F" strokeWidth="1.6" strokeLinecap="round" />

        {/* fillings peeking out at the top */}
        <g>
          <ellipse cx="65" cy="64" rx="31" ry="10" fill="#8B5A34" />
          <path d="M38 63c4-6 10-8 15-4 3-6 11-8 16-3 6-4 14-2 16 4-6 5-42 7-47 3Z" fill="#6FBF5E" />
          <circle cx="52" cy="59" r="4" fill="#E4573D" />
          <circle cx="82" cy="60" r="3.5" fill="#E4573D" />
          <rect x="62" y="54" width="9" height="7" rx="3" fill="#D99A5B" transform="rotate(12 62 54)" />
          <rect x="73" y="55" width="8" height="6" rx="3" fill="#E8B87C" transform="rotate(-14 73 55)" />
        </g>

        {/* face */}
        <g>
          <g className="laam-wa-eyes">
            <circle cx="54" cy="89" r="4.6" fill="#182A4E" />
            <circle cx="78" cy="89" r="4.6" fill="#182A4E" />
            <circle cx="55.6" cy="87.2" r="1.5" fill="#FFFFFF" />
            <circle cx="79.6" cy="87.2" r="1.5" fill="#FFFFFF" />
          </g>
          <ellipse cx="46" cy="96" rx="5.5" ry="3.2" fill="#F2A0A0" opacity="0.75" />
          <ellipse cx="86" cy="96" rx="5.5" ry="3.2" fill="#F2A0A0" opacity="0.75" />
          <path d="M58 99c3.5 4.5 13.5 4.5 17 0" fill="none" stroke="#182A4E" strokeWidth="2.8" strokeLinecap="round" />
        </g>

        {/* left arm resting */}
        <path d="M36 96c-5 4-6 10-3 15" fill="none" stroke="#C8965A" strokeWidth="5" strokeLinecap="round" />

        {/* waving arm */}
        <g className={waving ? "laam-wa-arm is-waving" : "laam-wa-arm"}>
          <path d="M96 92c8-2 13-10 12-20" fill="none" stroke="#C8965A" strokeWidth="5" strokeLinecap="round" />
          <circle cx="108" cy="69" r="7" fill="#F7E3B5" stroke="#C8965A" strokeWidth="2.5" />
          <path d="M105 66c2-2 4-2 6 0" fill="none" stroke="#C8965A" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* sparkles */}
        <g className="laam-wa-sparkles" fill="#F4C95D">
          <path d="M22 44l2.2 5.2L29.5 51l-5.3 1.8L22 58l-2.2-5.2L14.5 51l5.3-1.8L22 44Z" />
          <path d="M112 98l1.6 3.8 3.9 1.3-3.9 1.4-1.6 3.8-1.6-3.8-3.9-1.4 3.9-1.3 1.6-3.8Z" opacity="0.9" />
        </g>
      </g>
    </svg>
  );
}

export function WhatsAppWidget({ locale }: { locale: string }) {
  const copy = COPY[locale as keyof typeof COPY] ?? COPY.en;
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;
    const timer = window.setTimeout(() => setOpen(true), 1800);
    return () => window.clearTimeout(timer);
  }, [dismissed]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => setOpen(false), 10000);
    return () => window.clearTimeout(timer);
  }, [open]);

  const href = `https://web.whatsapp.com/send?phone=${whatsappDigits()}&text=${encodeURIComponent(copy.message)}`;

  return (
    <div className={open ? "laam-wa is-open" : "laam-wa"}>
      {open ? (
        <div className="laam-wa-bubble" role="dialog" aria-label={copy.bubbleTitle}>
          <button
            type="button"
            className="laam-wa-close"
            aria-label={copy.close}
            onClick={() => {
              setOpen(false);
              setDismissed(true);
            }}
          >
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
          <div className="laam-wa-head">
            <span className="laam-wa-avatar" aria-hidden>
              <Mascot waving={false} />
            </span>
            <div className="min-w-0">
              <p className="laam-wa-title">{copy.bubbleTitle}</p>
              <p className="laam-wa-status">
                <span className="laam-wa-online-dot" aria-hidden />
                {copy.online}
              </p>
            </div>
          </div>
          <p className="laam-wa-text">{copy.bubbleText}</p>
          <a href={href} target="_blank" rel="noreferrer" className="laam-wa-cta">
            <WhatsAppGlyph className="h-4 w-4" />
            {copy.cta}
          </a>
          <p className="laam-wa-fast">
            <span className="laam-wa-typing" aria-hidden>
              <i />
              <i />
              <i />
            </span>
            {copy.fast}
          </p>
        </div>
      ) : null}

      <button
        type="button"
        className="laam-wa-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-label={copy.cta}
        aria-expanded={open}
      >
        <span className="laam-wa-ring" aria-hidden />
        <span className="laam-wa-ring laam-wa-ring-2" aria-hidden />
        <span className="laam-wa-mascot" aria-hidden>
          <Mascot waving={open} />
        </span>
        <span className="laam-wa-btn">
          <WhatsAppGlyph className="laam-wa-glyph" />
        </span>
        <span className="laam-wa-badge" aria-hidden>1</span>
      </button>
    </div>
  );
}
