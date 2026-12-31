import { useEffect, useState } from "react";
import { Flag, Leaf, Snowflake, Sparkles, X } from "lucide-react";
import { seasonFor, seasons, type Season, type SeasonIcon } from "@/data/seasons";
import { trackEvent } from "@/lib/analytics";
import NewYearNote from "./NewYearNote";

const ICONS: Record<SeasonIcon, typeof Sparkles> = {
  snowflake: Snowflake,
  sparkles: Sparkles,
  leaf: Leaf,
  flag: Flag,
};

// Closing the note hides it for that season this year; next season still shows.
const hiddenKey = (season: Season, date: Date) => `juasoh:season-hidden:${season.id}-${date.getFullYear()}`;

/**
 * A one-line seasonal greeting on the home page, from src/data/seasons.ts.
 * Around New Year it's a live countdown instead.
 * It appears only after the page loads (it depends on the visitor's date, and
 * the HTML is pre-rendered once), and takes no space when there's no season.
 */
const SeasonalNote = () => {
  const [shown, setShown] = useState<{ season: Season; date: Date } | null>(null);

  useEffect(() => {
    const date = new Date();
    const preview = new URLSearchParams(window.location.search).get("season");
    const season = preview ? seasons.find((s) => s.id === preview) ?? null : seasonFor(date);
    if (!season) return;
    try {
      if (!preview && localStorage.getItem(hiddenKey(season, date))) return;
    } catch {
      // No storage (private mode): show it, and closing works for this visit.
    }
    setShown({ season, date });
  }, []);

  if (!shown) return null;
  const { season, date } = shown;
  const Icon = ICONS[season.icon];

  const close = () => {
    setShown(null);
    document.documentElement.removeAttribute("data-countdown");
    trackEvent("seasonal_note_closed", { season: season.id });
    try {
      localStorage.setItem(hiddenKey(season, date), "1");
    } catch {
      // Storage unavailable; it stays closed until the next visit.
    }
  };

  if (season.id === "new-year") return <NewYearNote date={date} onClose={close} />;

  return (
    <div
      role="note"
      aria-label="Seasonal greeting"
      data-season={season.id}
      className="season-note mb-6 inline-flex max-w-full items-center gap-2.5 rounded-full border border-border bg-card/80 py-1.5 pl-3 pr-1.5 text-sm shadow-sm backdrop-blur-sm"
    >
      <span className="season-icon relative grid h-6 w-6 shrink-0 place-items-center rounded-full bg-signal/15 text-foreground">
        <Icon aria-hidden="true" className="h-3.5 w-3.5" />
        <span aria-hidden="true" className="season-spark season-spark-1" />
        <span aria-hidden="true" className="season-spark season-spark-2" />
      </span>
      <span className="min-w-0">{season.text(date)}</span>
      <button
        type="button"
        onClick={close}
        aria-label="Close the seasonal greeting"
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-subtle transition-colors hover:bg-muted hover:text-foreground"
      >
        <X aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default SeasonalNote;
