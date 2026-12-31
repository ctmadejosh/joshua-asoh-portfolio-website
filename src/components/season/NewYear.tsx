import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { markOpeningSeen, newYearAt, nextNewYear, openingSeen, PLAY_OPENING, reducedMotion, type NewYear as Moment } from "@/lib/newYear";
import type { OpeningProps } from "./NewYearOpening";

/** Lifts the dark cover index.html put up before first paint. */
const uncover = () => document.documentElement.removeAttribute("data-opening");

/**
 * Decides when the full-page New Year opening plays: on a first visit in the
 * days around New Year, at midnight for anyone on the page, and when the
 * "Watch the fireworks" button asks for it. The opening itself is a separate
 * download, so the rest of the year nobody pays for it.
 */
const NewYear = () => {
  const [playing, setPlaying] = useState<{ moment: Moment; Opening: ComponentType<OpeningProps> } | null>(null);

  const busy = useRef(false);

  const play = useCallback((moment: Moment) => {
    // One that's already up changes over at midnight by itself.
    if (busy.current) return;
    busy.current = true;
    import("./NewYearOpening")
      .then(({ default: Opening }) => setPlaying({ moment, Opening }))
      .catch(() => {
        busy.current = false;
        uncover();
      });
  }, []);

  useEffect(() => {
    const now = new Date();
    const moment = newYearAt(now);
    if (moment && !window.location.hash && !reducedMotion() && !openingSeen(moment)) play(moment);
    else uncover();

    const replay = () => play(nextNewYear(new Date()));
    window.addEventListener(PLAY_OPENING, replay);

    // Still here at midnight? Celebrate, even if the opening played earlier.
    let midnight = 0;
    if (moment?.phase === "before" && !reducedMotion()) {
      const wait = new Date(moment.year, 0, 1).getTime() - now.getTime();
      midnight = window.setTimeout(() => play({ year: moment.year, phase: "after" }), wait + 50);
    }
    return () => {
      window.removeEventListener(PLAY_OPENING, replay);
      window.clearTimeout(midnight);
      uncover();
    };
  }, [play]);

  if (!playing) return null;
  const { moment, Opening } = playing;
  return (
    <Opening
      key={`${moment.year}-${moment.phase}`}
      moment={moment}
      onReady={uncover}
      onDone={() => {
        busy.current = false;
        // It may have started before midnight and ended after.
        markOpeningSeen(newYearAt(new Date()) ?? moment);
        setPlaying(null);
      }}
    />
  );
};

export default NewYear;
