import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import WordingToggle, { WORDINGS } from "@/components/site/WordingToggle";
import { explainerMedia } from "@/data/explainerFiles";
import { getExplainer, transcript, type Cut } from "@/data/explainers";
import { trackEvent } from "@/lib/analytics";

type Media = NonNullable<ReturnType<typeof explainerMedia>>;

/**
 * The video, with a large play button over its opening frame. The browser's
 * own controls take over once it plays; without scripts they show from the start.
 */
const Player = ({ id, cut, title, media }: { id: string; cut: Cut; title: string; media: Media }) => {
  const video = useRef<HTMLVideoElement>(null);
  const [waiting, setWaiting] = useState(false);
  useEffect(() => setWaiting(true), []);

  const play = () => {
    setWaiting(false);
    video.current?.focus();
    // If the browser refuses, its own controls are showing by now.
    video.current?.play().catch(() => undefined);
  };

  return (
    <div className="relative">
      <video
        ref={video}
        controls={!waiting}
        playsInline
        preload="none"
        poster={media.poster}
        width={1920}
        height={1080}
        aria-label={`${title} (video, ${media.seconds} seconds)`}
        onPlay={(e) => {
          setWaiting(false);
          if (e.currentTarget.currentTime < 1) trackEvent("explainer_play", { video: id, version: cut });
        }}
        onEnded={() => trackEvent("explainer_complete", { video: id, version: cut })}
        className="aspect-video h-auto w-full rounded-xl border border-border bg-card"
      >
        <source src={media.video} type="video/mp4" />
        <track kind="captions" src={media.captions} srcLang="en" label="English" default />
      </video>
      {waiting && (
        <button type="button" onClick={play} className="group absolute inset-0 rounded-xl" aria-label={`Play video: ${title}`}>
          <span className="absolute bottom-[4%] left-[5.7%] inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground shadow-lg transition-colors group-hover:bg-primary-hover sm:bottom-[6%] sm:px-5 sm:py-2.5 sm:text-base">
            <Play aria-hidden="true" className="h-4 w-4 fill-current" />
            Play video
          </span>
        </button>
      )}
    </div>
  );
};

/**
 * A 30-second explainer from src/data/explainers.ts, by id. Renders nothing
 * if there isn't one, so any page can ask for its video. When both cuts exist
 * the visitor picks one. The video file only downloads when they press play.
 */
const ExplainerVideo = ({ id, className = "" }: { id: string; className?: string }) => {
  const [chosen, setChosen] = useState<Cut>("plain");
  const explainer = getExplainer(id);
  const available = WORDINGS.filter(({ cut }) => explainer?.cuts[cut] && explainerMedia(id, cut));
  if (!explainer || !available.length) return null;

  // Moving between case studies keeps the choice, unless the next one lacks that cut.
  const cut = available.some((c) => c.cut === chosen) ? chosen : available[0].cut;
  const media = explainerMedia(id, cut)!;

  return (
    <figure className={className}>
      <div className="mb-3 flex min-h-9 flex-wrap items-center justify-between gap-3">
        <p className="eyebrow text-primary-ink">Watch · {media.seconds} seconds</p>
        {available.length > 1 && (
          <WordingToggle label="Video version" value={cut} onChange={setChosen} options={available} />
        )}
      </div>
      {/* A new player per file, so switching versions never leaves the old one playing. */}
      <Player key={media.video} id={id} cut={cut} title={explainer.title} media={media} />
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
