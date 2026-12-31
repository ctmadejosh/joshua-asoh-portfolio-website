import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { trackEvent } from "@/lib/analytics";
import { msUntil, type NewYear } from "@/lib/newYear";
import { CountdownDigits, useCountdown } from "./Countdown";
import { startSky, type Sky } from "./sky";

export type OpeningProps = { moment: NewYear; onReady: () => void; onDone: () => void };

/** How long the opening stays before it lifts by itself. */
const STAY_MS = 7500;
const LEAVE_MS = 900;

/**
 * The full-page New Year opening: four rockets burst into the year, with the
 * live countdown under it. It lifts by itself after a few seconds, or as soon
 * as the visitor scrolls, presses a key, or clicks.
 */
const NewYearOpening = ({ moment, onReady, onDone }: OpeningProps) => {
  const [phase, setPhase] = useState(moment.phase);
  const [leaving, setLeaving] = useState(false);
  // In the last minute it stays up, so nobody misses midnight.
  const [holds] = useState(() => moment.phase === "before" && msUntil(moment.year, new Date()) < 60_000);
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const sky = useRef<Sky | null>(null);
  const left = useRef(false);

  const ms = useCountdown(moment.year, () => {
    if (moment.phase !== "before") return;
    setPhase("after");
    sky.current?.finale();
  });

  const leave = useCallback(
    (how: string) => {
      if (left.current) return;
      left.current = true;
      setLeaving(true);
      sky.current?.scatter();
      trackEvent("new_year_opening", { closed_by: how });
      window.setTimeout(onDone, LEAVE_MS);
    },
    [onDone],
  );
  const latestLeave = useRef(leave);
  useEffect(() => {
    latestLeave.current = leave;
  }, [leave]);

  useEffect(() => {
    sky.current = startSky(canvas.current!, String(moment.year), moment.phase === "after");
    onReady();
    return () => sky.current?.stop();
    // Runs once: a new moment remounts this component (see its key).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // While it's up, the page behind can't be scrolled, focused or read out.
  useEffect(() => {
    const root = document.getElementById("root")!;
    const before = document.activeElement as HTMLElement | null;
    root.inert = true;
    document.documentElement.style.overflow = "hidden";
    button.current?.focus({ preventScroll: true });

    const go = (how: string) => () => latestLeave.current(how);
    const onKey = (e: KeyboardEvent) => {
      // Enter and Space already press the focused button.
      if (["Escape", "ArrowDown", "PageDown", "End"].includes(e.key)) latestLeave.current("key");
      e.stopPropagation();
    };
    const onScroll = go("scroll");
    window.addEventListener("wheel", onScroll, { passive: true });
    window.addEventListener("touchmove", onScroll, { passive: true });
    window.addEventListener("keydown", onKey, true);
    return () => {
      root.inert = false;
      document.documentElement.style.overflow = "";
      before?.focus?.({ preventScroll: true });
      window.removeEventListener("wheel", onScroll);
      window.removeEventListener("touchmove", onScroll);
      window.removeEventListener("keydown", onKey, true);
    };
  }, []);

  const arrivedLive = phase !== moment.phase;
  useEffect(() => {
    if (holds && !arrivedLive) return;
    const timer = window.setTimeout(() => latestLeave.current("timer"), STAY_MS);
    return () => window.clearTimeout(timer);
  }, [holds, arrivedLive]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={phase === "before" ? `Countdown to ${moment.year}` : `Happy New Year ${moment.year}`}
      className="ny-opening"
      data-leaving={leaving || undefined}
      onClick={() => leave("click")}
    >
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div className="ny-words">
        {phase === "before" ? (
          <>
            <p className="font-display text-2xl font-semibold sm:text-4xl">starts in</p>
            <div role="timer" className="mt-5 sm:mt-7">
              <CountdownDigits ms={ms} large />
            </div>
          </>
        ) : (
          <>
            <p className="font-display text-5xl font-bold tracking-tight sm:text-7xl">Happy New Year</p>
            <p className="mt-4 text-lg opacity-80 sm:text-xl">Glad you're starting it here.</p>
          </>
        )}
        <button ref={button} type="button" className="ny-enter" onClick={() => leave("button")}>
          {!(holds && !arrivedLive) && <span aria-hidden="true" className="ny-enter-fill" style={{ animationDuration: `${STAY_MS}ms` }} />}
          <span className="relative">Go to the site</span>
        </button>
      </div>
    </div>,
    document.body,
  );
};

export default NewYearOpening;
