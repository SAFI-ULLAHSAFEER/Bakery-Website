import Link from "next/link";
import { Play } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { ExperienceCopy } from "@/lib/experience-story";
import { TeaserArt } from "./scenes";
import "./experience.css";

export function ExperienceTeaser({
  locale,
  copy,
  qrValue,
  scanLabel,
}: {
  locale: Locale;
  copy: ExperienceCopy;
  qrValue: string;
  scanLabel?: string;
}) {
  return (
    <section className="exp-teaser" aria-labelledby="exp-teaser-title">
      <div className="exp-teaser-inner">
        <div className="exp-teaser-art" aria-hidden>
          <svg viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
            <TeaserArt qrValue={qrValue} scanLabel={scanLabel} />
          </svg>
        </div>
        <div className="exp-teaser-copy">
          <p className="exp-eyebrow">
            <span className="exp-eyebrow-dot" aria-hidden />
            {copy.teaserKicker}
          </p>
          <h2 id="exp-teaser-title" className="exp-teaser-title">
            {copy.teaserTitle.split("*").map((part, index) =>
              index % 2 === 1 ? (
                <span key={index} className="accent">
                  {part}
                </span>
              ) : (
                <span key={index}>{part}</span>
              ),
            )}
          </h2>
          <p className="exp-teaser-text">{copy.teaserText}</p>
          <div className="exp-teaser-actions">
            <Link href={`/${locale}/experience`} className="exp-btn exp-btn--primary">
              <Play className="h-4 w-4" aria-hidden />
              {copy.teaserCta}
            </Link>
            <span className="exp-teaser-note">{copy.teaserNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
