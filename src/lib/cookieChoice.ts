import { useSyncExternalStore } from "react";
import { startAnalytics, stopAnalytics } from "./analytics";

/**
 * Whether this visitor wants the Google Analytics cookies. Nothing is counted
 * until they allow it, from the notice (CookieNotice.tsx) or the privacy page.
 * "" means the visitor hasn't answered yet, which counts as no.
 */
export type CookieChoice = "" | "on" | "off";
export const COOKIE_CHOICE_KEY = "juasoh:cookies";

const listeners = new Set<() => void>();
// Remembers the answer for this visit when the browser blocks storage.
let fallback: CookieChoice = "";

export function readCookieChoice(): CookieChoice {
  try {
    const saved = localStorage.getItem(COOKIE_CHOICE_KEY);
    return saved === "on" || saved === "off" ? saved : fallback;
  } catch {
    return fallback;
  }
}

export function setCookieChoice(choice: "on" | "off") {
  fallback = choice;
  try {
    localStorage.setItem(COOKIE_CHOICE_KEY, choice);
  } catch {
    // Storage unavailable; the answer lasts until the page is closed.
  }
  if (choice === "off") stopAnalytics();
  else startAnalytics();
  listeners.forEach((tell) => tell());
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
};

/** null while pre-rendering and on the first render, before the browser's answer is known. */
export const useCookieChoice = () => useSyncExternalStore<CookieChoice | null>(subscribe, readCookieChoice, () => null);
