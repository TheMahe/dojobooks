// One-off data-prep: download publisher logo marks (apple-touch-icon / site
// icon) from each publisher's OWN official website — nominative use to
// identify the publisher, mirrored locally. Publishers without a confident
// domain (or whose fetch fails) render the monogram fallback instead.
// Run with: npx tsx scripts/fetch-publisher-logos.ts   (needs internet)
import { mkdirSync, writeFileSync } from "node:fs";
import { imageSize } from "./imageSize";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

// Publisher slug -> official domain. Curated; do not guess domains.
const DOMAINS: Record<string, string> = {
  "new-in-chess": "newinchess.com",
  "quality-chess": "qualitychess.co.uk",
  "everyman-chess": "everymanchess.com",
  "gambit-publications": "gambitbooks.com",
  "batsford": "batsfordbooks.com",
  "dover-publications": "doverpublications.com",
  "russell-enterprises": "russell-enterprises.com",
  "edition-olms": "edition-olms.com",
  "elk-and-ruby": "elkandruby.com",
  "chessable": "chessable.com",
  "thinkers-publishing": "thinkerspublishing.com",
  "faber-faber": "faber.co.uk",
  "wheatmark": "wheatmark.com",
  "trafford-publishing": "trafford.com",
};

async function get(url: string): Promise<Response | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(20000),
      redirect: "follow",
    });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

async function tryImage(url: string): Promise<Uint8Array | null> {
  const res = await get(url);
  if (!res) return null;
  const type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) return null;
  const buf = new Uint8Array(await res.arrayBuffer());
  const size = imageSize(buf);
  // Icons below 57px look mushy in a 96px circle — reject them.
  if (!size || size.width < 57) return null;
  return buf;
}

async function fetchLogo(domain: string): Promise<Uint8Array | null> {
  for (const path of ["/apple-touch-icon.png", "/apple-touch-icon-precomposed.png"]) {
    const buf = await tryImage(`https://${domain}${path}`);
    if (buf) return buf;
  }
  // Fall back to icons declared in the homepage <head>, then to the site's own
  // header logo <img> (src/alt/class mentioning "logo").
  const res = await get(`https://${domain}/`);
  if (!res) return null;
  const html = await res.text();
  const iconHrefs = [...html.matchAll(
    /<link[^>]+rel=["'](?:apple-touch-icon[^"']*|icon|shortcut icon)["'][^>]*href=["']([^"']+)["']/gi
  )]
    .map((m) => m[1])
    .filter((h) => !h.split("?")[0].endsWith(".ico"));
  const logoImgs = [...html.matchAll(/<img[^>]+>/gi)]
    .map((m) => m[0])
    .filter((tag) => /logo/i.test(tag))
    .map((tag) => tag.match(/\ssrc=["']([^"']+)["']/i)?.[1])
    .filter((src): src is string => Boolean(src) && !src!.startsWith("data:"));
  for (const href of [...iconHrefs, ...logoImgs.slice(0, 3)]) {
    try {
      const url = new URL(href, `https://${domain}/`).toString();
      const buf = await tryImage(url);
      if (buf) return buf;
    } catch {
      /* bad URL in markup — try the next candidate */
    }
  }
  return null;
}

async function main() {
  mkdirSync(new URL("../public/publishers/", import.meta.url), { recursive: true });
  const logos: Record<string, string> = {};
  for (const [slug, domain] of Object.entries(DOMAINS)) {
    const buf = await fetchLogo(domain);
    if (buf) {
      const file = `${slug}.png`;
      writeFileSync(
        new URL(`../public/publishers/${file}`, import.meta.url),
        Buffer.from(buf)
      );
      logos[slug] = `/publishers/${file}`;
      console.log(`✓ ${slug} (${domain})`);
    } else {
      console.log(`· ${slug}: no usable icon (monogram fallback)`);
    }
  }
  writeFileSync(
    new URL("../prisma/publisherlogos.json", import.meta.url),
    JSON.stringify(logos, null, 2) + "\n"
  );
  console.log(`\nSaved ${Object.keys(logos).length} logos -> public/publishers/`);
}

main();
