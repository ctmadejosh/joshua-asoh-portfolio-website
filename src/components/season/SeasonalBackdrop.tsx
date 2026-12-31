import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { themeFor, type Theme } from "@/data/seasons";
import { trackEvent } from "@/lib/analytics";
import { reducedMotion } from "@/lib/newYear";
import type { Drift } from "./drift";

const PAUSED_KEY = "juasoh:season-paused";

/**
 * The seasonal theme behind the whole home page: a tint, and something
 * drifting (see src/data/seasons.ts). It loads after the page is ready, sits
 * behind everything, and has a pause button that remembers the choice. With
 * reduced motion it's a still picture.
 */
const SeasonalBackdrop = () => {
  const [theme, setTheme] = useState<Theme | null>(null);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drift = useRef<Drift | null>(null);

  useEffect(() => {
    const start = () => {
      setStill(reducedMotion());
      try {
        setPaused(localStorage.getItem(PAUSED_KEY) === "1");
      } catch {
        // No storage: it plays, and the button works for this visit.
      }
      setTheme(themeFor(new Date(), new URLSearchParams(window.location.search).get("season")));
    };
    // Safari has no requestIdleCallback.
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(start, 600);
      return () => clearTimeout(timer);
    }
    const idle = requestIdleCallback(start, { timeout: 2500 });
    return () => cancelIdleCallback(idle);
  }, []);

  useEffect(() => {
    if (!theme) return;
    let gone = false;
    import("./drift")
      .then(({ startDrift }) => {
        if (gone || !canvas.current) return;
        drift.current = startDrift(canvas.current, theme.drift, still);
        if (canvas.current.dataset.paused) drift.current.pause();
      })
      .catch(() => {
        // Decoration only: the tint stays, nothing drifts.
      });
    return () => {
      gone = true;
      drift.current?.stop();
      drift.current = null;
    };
  }, [theme, still]);

  if (!theme) return null;

  const toggle = () => {
    const next = !paused;
    setPaused(next);
    if (next) drift.current?.pause();
    else drift.current?.play();
    trackEvent("season_motion", { theme: theme.id, state: next ? "paused" : "playing" });
    try {
      localStorage.setItem(PAUSED_KEY, next ? "1" : "0");
    } catch {
      // The choice lasts until the page is closed.
    }
  };
  const Icon = paused ? Play : Pause;

  return (
    <>
      <div aria-hidden="true" data-theme={theme.id} className="season-backdrop">
        <canvas ref={canvas} data-paused={paused || undefined} className="h-full w-full" />
      </div>
      {!still && (
        <button
          type="button"
          onClick={toggle}
          className="absolute right-4 top-3 z-[1] inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Icon aria-hidden="true" className="h-3 w-3" />
          {paused ? "Play" : "Pause"} the {theme.noun}
        </button>
      )}
    </>
  );
};

export default SeasonalBackdrop;
