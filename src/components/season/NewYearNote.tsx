import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { newYearAt, nextNewYear, PLAY_OPENING, reducedMotion } from "@/lib/newYear";
import { CountdownDigits, useCountdown } from "./Countdown";

/** The home page's countdown to New Year. At midnight it turns into the greeting. */
const NewYearNote = ({ date, onClose }: { date: Date; onClose: () => void }) => {
  const [moment, setMoment] = useState(() => newYearAt(date) ?? nextNewYear(date));
  const [canPlay] = useState(() => !reducedMotion());
  const ms = useCountdown(moment.year, () => setMoment((m) => ({ ...m, phase: "after" })));

  return (
    <div
      role="note"
      aria-label="Seasonal greeting"
      data-season="new-year"
      className="season-note relative mb-7 max-w-md rounded-2xl border border-border bg-card/85 p-4 pr-11 shadow-sm"
    >
      {moment.phase === "before" ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className="font-display text-lg font-semibold leading-tight">{moment.year} starts in</p>
          <div role="timer">
            <CountdownDigits ms={ms} />
          </div>
        </div>
      ) : (
        <p className="font-display text-lg font-semibold leading-snug">
          Happy New Year. <span className="text-primary-ink">Welcome to {moment.year}.</span>
        </p>
      )}
      {canPlay && (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(PLAY_OPENING))}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary-ink underline decoration-primary/30 decoration-2 underline-offset-4 hover:decoration-primary"
        >
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
          Watch the fireworks
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close the seasonal greeting"
        className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full text-subtle transition-colors hover:bg-muted hover:text-foreground"
      >
        <X aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default NewYearNote;
