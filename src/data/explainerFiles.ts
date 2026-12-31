import files from "./explainerFiles.json";
import { explainerFile, getExplainer, transcript, type Cut } from "./explainers";
import { SITE_URL } from "./site";

/**
 * Where a rendered video lives and how long it runs. explainerFiles.json is
 * written by scripts/explainers/render.mjs; a cut with no entry hasn't been
 * rendered yet, so the site leaves it out instead of showing a broken player.
 */
const rendered = files as Record<string, { seconds: number; hash: string } | undefined>;

export function explainerMedia(id: string, cut: Cut) {
  const file = rendered[explainerFile(id, cut)];
  if (!file) return null;
  // The fingerprint in the URL makes browsers fetch a re-rendered video instead of a cached one.
  const url = (ext: string) => `/explainers/${explainerFile(id, cut)}.${ext}?v=${file.hash}`;
  return { seconds: file.seconds, video: url("mp4"), poster: url("jpg"), captions: url("vtt") };
}

/** schema.org VideoObject for the plain-English cut, so search engines can list the video. */
export function explainerJsonLd(id: string): Record<string, unknown>[] {
  const explainer = getExplainer(id);
  const media = explainerMedia(id, "plain");
  if (!explainer || !media) return [];
  return [
    {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: explainer.title,
      description: explainer.description,
      thumbnailUrl: `${SITE_URL}${media.poster}`,
      contentUrl: `${SITE_URL}${media.video}`,
      uploadDate: `${explainer.published}T12:00:00Z`,
      duration: `PT${media.seconds}S`,
      transcript: transcript(explainer.cuts.plain).join(" "),
    },
  ];
}
