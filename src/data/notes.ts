import { caseStudies, readingMinutes } from "./work";

/**
 * Everything written on the site, newest first: the index behind /notes and
 * the RSS feed at /rss.xml (built by scripts/prerender.mjs). Today it holds
 * the case studies; a future post type only needs a new `kind` and an entry.
 */
export type NoteKind = "Case study";

export type Note = {
  title: string;
  summary: string;
  kind: NoteKind;
  /** Site path the note lives at. */
  path: string;
  /** YYYY-MM-DD. */
  published: string;
  minutes: number;
  /** Where the work happened, e.g. "The Hartford · 2026". */
  context: string;
};

export const notes: Note[] = caseStudies
  .map((study) => ({
    title: study.title,
    summary: study.lede,
    kind: "Case study" as const,
    path: `/work/${study.slug}`,
    published: study.published,
    minutes: readingMinutes(study),
    context: study.eyebrow,
  }))
  // Stable sort: notes from the same day keep the order they have on /work.
  .sort((a, b) => b.published.localeCompare(a.published));

export const RSS_PATH = "/rss.xml";
export const FEED_TITLE = "Joshua Asoh: Notes";
export const FEED_DESCRIPTION =
  "Case studies and writing by Joshua Asoh on platform engineering, developer experience, and building on AWS.";

/** "2026-11-12" -> "November 12, 2026", without the visitor's time zone shifting the day. */
export const formatNoteDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
