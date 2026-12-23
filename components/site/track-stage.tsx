import type { CSSProperties } from "react";
import { Check, Home, Store } from "lucide-react";

type TrackStageProps = {
  status: "PENDING" | "PREPARING" | "READY" | "COLLECTED" | "CANCELLED";
  channel: "POS" | "PICKUP" | "DELIVERY";
  labels: {
    title: string;
    kitchen: string;
    counter: string;
    door: string;
    pending: string;
    preparing: string;
    ready: string;
    collected: string;
    eta: string;
    etaPending: string;
    etaPreparing: string;
    etaReady: string;
    etaCollected: string;
    progress: string;
    delivery: string;
  };
};

const STATE: Record<
  TrackStageProps["status"],
  { progress: number; headline: string; eta: string }
> = {
  PENDING: { progress: 15, headline: "pending", eta: "etaPending" },
  PREPARING: { progress: 48, headline: "preparing", eta: "etaPreparing" },
  READY: { progress: 78, headline: "ready", eta: "etaReady" },
  COLLECTED: { progress: 100, headline: "collected", eta: "etaCollected" },
  CANCELLED: { progress: 0, headline: "pending", eta: "etaPending" },
};

export function TrackStage({ status, channel, labels }: TrackStageProps) {
  const state = STATE[status] ?? STATE.PENDING;
  const headlineKey = state.headline;
  const etaKey = state.eta;
  const headline = labels[headlineKey as keyof typeof labels];
  const eta = labels[etaKey as keyof typeof labels];
  const destination = channel === "DELIVERY" ? labels.door : labels.counter;
  const percent = status === "CANCELLED" ? 0 : state.progress;
  const cooking = status === "PREPARING";
  const done = status === "COLLECTED";

  return (
    <div className={`track-stage track-stage--${status.toLowerCase()} ${cooking ? "is-cooking" : ""} ${done ? "is-done" : ""}`}>
      <div className="track-stage-head">
        <div>
          <p className="track-stage-eyebrow">
            <span className="track-live-dot" aria-hidden />
            {labels.title}
          </p>
          <p className="track-stage-headline">{headline}</p>
        </div>
        <div className="track-eta">
          <span>{labels.eta}</span>
          <strong>{eta}</strong>
        </div>
      </div>

      <div className="track-scene" aria-hidden>
        <div className="track-sky">
          <span className="track-cloud c1" />
          <span className="track-cloud c2" />
          <span className="track-star s1" />
          <span className="track-star s2" />
          <span className="track-star s3" />
          <span className="track-star s4" />
        </div>

        <div className="track-horizon">
          <span className="track-building b1" />
          <span className="track-building b2" />
          <span className="track-building b3" />
          <span className="track-building b4" />
        </div>

        <div className="track-kitchen">
          <div className="track-kitchen-sign">{labels.kitchen}</div>
          <div className="track-grill">
            <span className="track-cone" />
            <span className="track-skewer" />
            <span className="track-flame f1" />
            <span className="track-flame f2" />
            <span className="track-flame f3" />
          </div>
          <div className="track-chef">
            <span className="track-chef-hat" />
            <span className="track-chef-head">
              <i />
              <i />
            </span>
            <span className="track-chef-body" />
            <span className="track-chef-arm" />
            <span className="track-knife" />
          </div>
          <span className="track-steam st1" />
          <span className="track-steam st2" />
          <span className="track-steam st3" />
        </div>

        <div className="track-window">
          <span className="track-order-check">
            <Check className="h-4 w-4" />
          </span>
        </div>

        <div className="track-destination">
          <span className="track-dest-badge">
            {channel === "DELIVERY" ? <Home className="h-5 w-5" /> : <Store className="h-5 w-5" />}
          </span>
          <span className="track-dest-label">{destination}</span>
        </div>

        <div className="track-road">
          <span className="track-road-line" />
        </div>

        <div className="track-rider">
          <svg viewBox="0 0 96 58" className="track-scooter" role="presentation">
            <circle cx="22" cy="44" r="10" fill="#0f1a33" stroke="#d8c0a0" strokeWidth="3" />
            <circle cx="72" cy="44" r="10" fill="#0f1a33" stroke="#d8c0a0" strokeWidth="3" />
            <circle cx="22" cy="44" r="3" fill="#d8c0a0" />
            <circle cx="72" cy="44" r="3" fill="#d8c0a0" />
            <path d="M14 38 L32 22 L52 22 L66 40 Z" fill="#e33b2e" />
            <path d="M58 22 L68 12 L76 14" fill="none" stroke="#d8c0a0" strokeWidth="4" strokeLinecap="round" />
            <rect x="34" y="6" width="22" height="18" rx="4" fill="#f3e6cf" stroke="#0f1a33" strokeWidth="2" />
            <path d="M38 12 H52 M38 17 H48" stroke="#e33b2e" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="49" cy="3" r="6" fill="#f1c9a5" />
            <path d="M42 3 Q49 -4 57 3 Z" fill="#e33b2e" />
            <path d="M44 18 L36 30" stroke="#0f1a33" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <span className="track-speed sp1" />
          <span className="track-speed sp2" />
          <span className="track-speed sp3" />
        </div>

        <div className="track-confetti">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties} />
          ))}
        </div>
      </div>

      <div className="track-progress-row">
        <span className="track-progress-label">{labels.progress}</span>
        <div className="track-progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <span className="track-progress-fill" style={{ width: `${percent}%` }} />
        </div>
        <span className="track-progress-pct">{percent}%</span>
      </div>
    </div>
  );
}
