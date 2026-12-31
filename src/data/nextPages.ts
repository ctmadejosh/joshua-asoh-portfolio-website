/**
 * The page to read after this one, shown at the bottom of each main page so a
 * visitor always has an obvious next step. Pages that already end in their own
 * call to action aren't listed, so they never get two: home, about, contact,
 * status, the websites quote form, and each case study's "Next case study".
 *
 * A visitor who started a route on the home page sees its next stop instead
 * (tours.ts).
 */
export const NEXT_PAGES: Record<string, { to: string; label: string; blurb: string }> = {
  "/experience": { to: "/work", label: "Work", blurb: "Case studies: the problem, my part, and the outcome." },
  "/work": { to: "/projects", label: "Projects", blurb: "Things I've built on my own." },
  "/coding": { to: "/projects", label: "Projects", blurb: "What those commits turned into." },
  "/projects": { to: "/notes", label: "Notes", blurb: "Writing on what I'm building and learning." },
  "/notes": { to: "/contact", label: "Contact", blurb: "Questions about any of it? Ask me." },
  "/resume": { to: "/work", label: "Work", blurb: "The stories behind these bullet points." },
  "/projects/changelog": { to: "/projects", label: "Projects", blurb: "What all these changes add up to." },
};
