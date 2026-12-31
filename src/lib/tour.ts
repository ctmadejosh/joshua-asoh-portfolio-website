import { useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";
import { tours, type Tour } from "@/data/tours";

/**
 * The route a visitor has started, if any. Kept in memory only, so nothing is
 * stored in their browser: a reload simply goes back to the ordinary links.
 */
let current: Tour | null = null;
const listeners = new Set<() => void>();

export function startTour(tour: Tour) {
  current = tour;
  listeners.forEach((tell) => tell());
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => listeners.delete(tell);
};

/** The visitor's route and where this page is on it, or null when they aren't on one. */
export function useTourStop() {
  const tour = useSyncExternalStore(subscribe, () => current, () => null);
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "") || "/";
  const index = tour ? tour.stops.findIndex((stop) => stop.to === path) : -1;
  if (!tour || index < 0) return null;
  return { tour, index, next: tour.stops[index + 1] ?? null };
}

