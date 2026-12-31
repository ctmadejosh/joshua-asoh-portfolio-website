import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import { HeadContext, type HeadData } from "./components/site/Seo";
import { caseStudies } from "./data/work";
import { CHANGELOG_PATH, changelogs } from "./data/changelogs";
import { posts } from "./data/posts";
import { notes, FEED_TITLE, FEED_DESCRIPTION, RSS_PATH } from "./data/notes";

/** The RSS feed's contents, written to dist/rss.xml by scripts/prerender.mjs. */
export const feed = { title: FEED_TITLE, description: FEED_DESCRIPTION, path: RSS_PATH, items: notes };

/** Every route that gets its own static HTML file and sitemap entry. */
export const routes = [
  "/",
  "/about",
  "/work",
  ...caseStudies.map((study) => `/work/${study.slug}`),
  "/notes",
  ...posts.map((post) => `/notes/${post.slug}`),
  "/projects",
  CHANGELOG_PATH,
  ...changelogs.map((log) => `${CHANGELOG_PATH}/${log.slug}`),
  "/coding",
  "/experience",
  "/resume",
  "/web-design",
  "/contact",
  "/status",
  "/privacy",
];

/** Pre-rendered so they load with a 200, but kept out of the sitemap (and noindex). */
export const privateRoutes = ["/inbox"];

export function render(url: string) {
  let head: HeadData | null = null;
  const html = renderToString(
    <StrictMode>
      <HeadContext.Provider value={{ set: (data) => (head = data) }}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HeadContext.Provider>
    </StrictMode>
  );
  return { html, head: head as HeadData | null };
}
