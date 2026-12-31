# Seasons and New Year

The home page follows the calendar, in the visitor's own time zone. Everything here is decoration: the page works the same without it.

| Piece | When | Code |
|---|---|---|
| Theme behind the page: a tint, and snow, petals, fireflies, leaves or fireworks | Every day | `themes` in `src/data/seasons.ts`, drawn by `src/components/season/drift.ts` |
| Note at the top | Holidays | `seasons` in `src/data/seasons.ts` |
| Countdown | Dec 26 to Dec 31 | `NewYearNote.tsx` |
| Full-page opening | A first visit from Dec 26 to Jan 3, and at midnight for anyone on the page | `NewYear.tsx`, `NewYearOpening.tsx`, `sky.ts` |

## Preview

Add `?season=` and an id to the home page's address: `winter`, `spring`, `summer`, `autumn`, `new-year`, `winter-holidays`, `independence-day` or `thanksgiving`. "Watch the fireworks" on the New Year note plays the opening again.

## Rules it keeps

- **It never traps anyone.** The opening lifts by itself after 7.5 seconds, or as soon as someone scrolls, clicks or presses Escape. It plays once before midnight and once after. In the last minute of the year it waits for midnight.
- **Reduced motion:** no opening, and the backdrop is a still picture.
- **Moving things can be paused.** The button at the top right remembers the choice.
- **It loads last.** The drawing code is two small files, fetched after the page is ready. The backdrop stops while the tab is hidden.

`index.html` repeats the New Year dates so it can darken the page before first paint. If you change them, change `src/lib/newYear.ts` too.
