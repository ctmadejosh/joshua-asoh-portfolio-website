import { useEffect, useRef, useState } from "react";

/** How long a tile takes to tell its story by itself. Under 5 s, so it needs no pause button (WCAG 2.2.2). */
const PLAY_MS = 4200;

/**
 * Runs a tile's animation as a story with a position from 0 (start) to 1
 * (finished). It plays once when the tile scrolls into view, then rests. With
 * a mouse, moving across the picture scrubs through it; leaving lets it finish.
 * Hovering or focusing the rest of the card plays it again. Nothing runs
 * between those, and nothing at all with reduced motion or Data Saver.
 */
export function useStory<T extends HTMLElement>(ready: boolean) {
  const picture = useRef<T>(null);
  const [t, setT] = useState(0);
  const run = useRef({ at: 0, goal: null as number | null, frame: 0, last: 0 });

  useEffect(() => {
    const el = picture.current;
    if (!ready || !el) return;
    const r = run.current;
    const tick = (now: number) => {
      const passed = r.last ? Math.min(50, now - r.last) : 16;
      r.last = now;
      if (r.goal === null) r.at = Math.min(1, r.at + passed / PLAY_MS);
      // Following the pointer: close a share of the gap each frame, so it glides.
      else r.at += (r.goal - r.at) * (1 - Math.exp(-passed / 90));
      setT(r.at);
      const resting = r.goal === null ? r.at >= 1 : Math.abs(r.goal - r.at) < 0.001;
      r.frame = resting ? 0 : requestAnimationFrame(tick);
      if (resting) r.last = 0;
    };
    const wake = () => {
      if (!r.frame) r.frame = requestAnimationFrame(tick);
    };
    const play = () => {
      r.at = 0;
      r.goal = null;
      wake();
    };
    const scrub = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const box = el.getBoundingClientRect();
      // The outer tenth on each side counts as the very start and end.
      r.goal = Math.min(1, Math.max(0, ((e.clientX - box.left) / box.width - 0.1) / 0.8));
      wake();
    };
    const release = () => {
      r.goal = null;
      wake();
    };
    const card = el.closest<HTMLElement>("[data-tile]") ?? el;
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "touch" && !el.contains(e.target as Node) && !r.frame) play();
    };
    const focus = (e: FocusEvent) => {
      if ((e.target as HTMLElement).matches(":focus-visible") && !card.contains(e.relatedTarget as Node | null)) play();
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        play();
        seen.disconnect();
      },
      { threshold: 0.55 },
    );
    seen.observe(el);
    el.addEventListener("pointermove", scrub);
    el.addEventListener("pointerleave", release);
    card.addEventListener("pointerenter", enter);
    card.addEventListener("focusin", focus);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(r.frame);
      r.frame = 0;
      el.removeEventListener("pointermove", scrub);
      el.removeEventListener("pointerleave", release);
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("focusin", focus);
    };
  }, [ready]);

  return { picture, t };
}

/** Whether to animate at all. */
export const motionWelcome = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
