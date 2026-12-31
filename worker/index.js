// Serves the case study videos in byte ranges. Everything else on the site is
// a plain static file and never reaches this Worker (see run_worker_first in
// wrangler.jsonc).
//
// Why: Cloudflare answers a Range request for a static file with the whole
// file and a 200, and Safari (every iPhone) won't play a video without a 206.
// https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests

/** "bytes=0-99", "bytes=100-" or "bytes=-100" to [first, last]; null if it can't be met. */
export function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (!m[1] && !m[2])) return undefined; // Not one plain range: send the whole file.
  const first = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const last = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return first > last || first >= size ? null : [first, last];
}

export default {
  async fetch(request, env) {
    const range = request.headers.get("range");
    const plain = new Request(request);
    plain.headers.delete("range");
    const file = await env.ASSETS.fetch(plain);
    if (file.status !== 200 || !new URL(request.url).pathname.endsWith(".mp4")) return file;

    const headers = new Headers(file.headers);
    headers.set("accept-ranges", "bytes");
    if (!range || request.method !== "GET" || request.headers.has("if-range")) return new Response(file.body, { status: 200, headers });

    // Files are capped at 25 MB by Cloudflare, so one fits in memory.
    const bytes = await file.arrayBuffer();
    const wanted = parseRange(range, bytes.byteLength);
    if (wanted === undefined) return new Response(bytes, { status: 200, headers });
    headers.delete("content-length");
    if (wanted === null) {
      headers.set("content-range", `bytes */${bytes.byteLength}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set("content-range", `bytes ${wanted[0]}-${wanted[1]}/${bytes.byteLength}`);
    return new Response(bytes.slice(wanted[0], wanted[1] + 1), { status: 206, headers });
  },
};
