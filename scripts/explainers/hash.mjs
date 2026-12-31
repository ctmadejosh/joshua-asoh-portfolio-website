import crypto from "node:crypto";

/** Bump when the template's look changes, so every video counts as out of date. */
export const TEMPLATE_VERSION = 1;

/** Fingerprint of everything a video is made from. Stored in
 * src/data/explainerFiles.json at render time and compared by
 * e2e/explainers.spec.ts, so a script can't change without its video. */
export const sceneHash = (scenes) =>
  crypto.createHash("sha256").update(JSON.stringify([TEMPLATE_VERSION, scenes])).digest("hex").slice(0, 12);
