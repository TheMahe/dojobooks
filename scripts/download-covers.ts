// One-off data-prep: mirror every remote cover from bookmeta.json into
// public/covers/ so the site serves covers locally (fast, no third-party
// latency or breakage). Writes prisma/localcovers.json (slug -> local path);
// the seed prefers the local path when present.
// Run with: npx tsx scripts/download-covers.ts   (needs internet)
import { mkdirSync, writeFileSync } from "node:fs";
import { imageSize } from "./imageSize";
import bookmetaJson from "../prisma/bookmeta.json";

type Meta = { cover?: string };
const bookmeta = bookmetaJson as Record<string, Meta>;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

async function download(slug: string, url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.byteLength < 3000 || !imageSize(buf)) return null;
    const extMatch = url.match(/\.(jpe?g|png|webp)(?:$|\?)/i)?.[1]?.toLowerCase();
    const ext = extMatch === "jpeg" ? "jpg" : extMatch ?? "jpg";
    const file = `${slug}.${ext}`;
    writeFileSync(
      new URL(`../public/covers/${file}`, import.meta.url),
      Buffer.from(buf)
    );
    return `/covers/${file}`;
  } catch {
    return null;
  }
}

async function main() {
  mkdirSync(new URL("../public/covers/", import.meta.url), { recursive: true });
  const entries = Object.entries(bookmeta).filter(([, m]) => m.cover);
  const local: Record<string, string> = {};
  let failed = 0;

  const queue = [...entries];
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const [slug, meta] = queue.shift()!;
      const path = await download(slug, meta.cover!);
      if (path) {
        local[slug] = path;
      } else {
        failed += 1;
        console.log(`✗ ${slug} (kept remote URL)`);
      }
    }
  });
  await Promise.all(workers);

  writeFileSync(
    new URL("../prisma/localcovers.json", import.meta.url),
    JSON.stringify(local, null, 2) + "\n"
  );
  console.log(
    `Mirrored ${Object.keys(local).length}/${entries.length} covers to public/covers/ (${failed} kept remote).`
  );
}

main();
