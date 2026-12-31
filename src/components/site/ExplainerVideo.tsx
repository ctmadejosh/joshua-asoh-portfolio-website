import { useState } from "react";
import { explainerMedia } from "@/data/explainerFiles";
import { getExplainer, transcript, type Cut } from "@/data/explainers";
import { trackEvent } from "@/lib/analytics";

const CUTS: { cut: Cut; label: string }[] = [
  { cut: "plain", label: "Plain English" },
  { cut: "technical", label: "Technical" },
];

/**
 * A 30-second explainer from src/data/explainers.ts, by id. Renders nothing
 * if there isn't one, so any page can ask for its video. When both cuts exist
 * the visitor picks one. The video file only downloads when they press play.
 */
const ExplainerVideo = ({ id, className = "" }: { id: string; className?: string }) => {
  const [chosen, setChosen] = useState<Cut>("plain");
  const explainer = getExplainer(id);
  const available = CUTS.filter(({ cut }) => explainer?.cuts[cut] && explainerMedia(id, cut));
  if (!explainer || !available.length) return null;

  // Moving between case studies keeps the choice, unless the next one lacks that cut.
  const cut = available.some((c) => c.cut === chosen) ? chosen : available[0].cut;
  const media = explainerMedia(id, cut)!;

  return (
    <figure className={className}>
      <div className="mb-3 flex min-h-9 flex-wrap items-center justify-between gap-3">
        <p className="eyebrow text-primary-ink">Watch · {media.seconds} seconds</p>
        {available.length > 1 && (
          <div role="group" aria-label="Video version" className="flex rounded-lg border border-border-strong p-0.5">
            {available.map((option) => (
              <button
                key={option.cut}
                type="button"
                aria-pressed={cut === option.cut}
                onClick={() => setChosen(option.cut)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  cut === option.cut ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <video
        // A new element per file, so switching versions never leaves the old one playing.
        key={media.video}
        controls
        playsInline
        preload="none"
        poster={media.poster}
        width={1920}
        height={1080}
        aria-label={`${explainer.title} (video, ${media.seconds} seconds)`}
        onPlay={(e) => {
          if (e.currentTarget.currentTime < 1) trackEvent("explainer_play", { video: id, version: cut });
        }}
        onEnded={() => trackEvent("explainer_complete", { video: id, version: cut })}
        className="aspect-video h-auto w-full rounded-xl border border-border bg-card"
      >
        <source src={media.video} type="video/mp4" />
        <track kind="captions" src={media.captions} srcLang="en" label="English" default />
      </video>
      <details className="mt-3 text-sm text-muted-foreground">
        <summary className="cursor-pointer font-medium hover:text-foreground">Read the transcript</summary>
        <div className="mt-3 max-w-2xl space-y-2 leading-relaxed">
          {transcript(explainer.cuts[cut]!).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </details>
    </figure>
  );
};

export default ExplainerVideo;
