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
    booked: string;
    progress: string;
    delivery: string;
  };
  /** Booked collect time chosen by the customer — replaces the guessed ETA. */
  bookedFor?: string;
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

export function TrackStage({ status, channel, labels, bookedFor }: TrackStageProps) {
  const state = STATE[status] ?? STATE.PENDING;
  const headlineKey = state.headline;
  const etaKey = state.eta;
  const headline = labels[headlineKey as keyof typeof labels];
  const eta = labels[etaKey as keyof typeof labels];
  const showsBooking = Boolean(bookedFor) && status !== "READY" && status !== "COLLECTED" && status !== "CANCELLED";
  const destination = channel === "DELIVERY" ? labels.door : labels.counter;
  const percent = status === "CANCELLED" ? 0 : state.progress;
  const cooking = status === "PREPARING";
  const ready = status === "READY" || status === "COLLECTED";
  const done = status === "COLLECTED";

  return (
    <div
      className={`track-stage track-stage--${status.toLowerCase()} ${cooking ? "is-cooking" : ""} ${
        ready ? "is-ready" : ""
      } ${done ? "is-done" : ""}`}
    >
      <div className="track-stage-head">
        <div>
          <p className="track-stage-eyebrow">
            <span className="track-live-dot" aria-hidden />
            {labels.title}
          </p>
          <p className="track-stage-headline">{headline}</p>
        </div>
        <div className="track-eta">
          <span>{showsBooking ? labels.booked : labels.eta}</span>
          <strong>{showsBooking ? bookedFor : eta}</strong>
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

        {/* Kitchen station — chef slicing shawarma while the order is preparing */}
        <div className="track-kitchen">
          <div className="track-kitchen-sign">{labels.kitchen}</div>
          <div className="track-grill">
            <span className="track-skewer" />
            <span className="track-cone" />
            <span className="track-slice m1" />
            <span className="track-slice m2" />
            <span className="track-slice m3" />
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

        {/* Order ticket waiting on the counter for a new order */}
        <div className="track-ticket">
          <span className="track-ticket-line l1" />
          <span className="track-ticket-line l2" />
          <span className="track-ticket-line l3" />
        </div>

        {/* Ready station — fresh bread and wrap waiting on the tray */}
        <div className="track-bread-station">
          <span className="track-ready-glow" />
          <div className="track-bread-tray" />
          <span className="track-pita p1" />
          <span className="track-pita p2" />
          <span className="track-pita p3" />
          <span className="track-wrap" />
          <span className="track-bread-steam bs1" />
          <span className="track-bread-steam bs2" />
          <span className="track-bread-steam bs3" />
          <span className="track-ready-spark rs1" />
          <span className="track-ready-spark rs2" />
          <span className="track-ready-spark rs3" />
          <span className="track-ready-check">
            <Check className="h-4 w-4" />
          </span>
        </div>

        <div className="track-destination">
          <span className="track-dest-badge">
            {channel === "DELIVERY" ? <Home className="h-5 w-5" /> : <Store className="h-5 w-5" />}
          </span>
          <span className="track-dest-label">{destination}</span>
        </div>

        <div className="track-counter" />

        <div className="track-confetti">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties} />
          ))}
        </div>
      </div>

      <div className="track-progress-row">
        <span className="track-progress-label">{labels.progress}</span>
        <div
          className={`track-progress ${cooking ? "is-loading" : ""}`}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span className="track-progress-fill" style={{ width: `${percent}%` }} />
        </div>
        <span className={`track-progress-pct ${cooking ? "is-loading" : ""}`}>{percent}%</span>
      </div>
    </div>
  );
}
