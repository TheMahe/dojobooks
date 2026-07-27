// Probes every cover URL in prisma/bookmeta.json for availability and pixel
// dimensions, and writes prisma/coveraudit.json. generate-reports.ts folds the
// results into docs/metadata-needed.md (cover-quality section).
// Run with: npx tsx scripts/audit-covers.ts   (needs internet)
import { writeFileSync } from "node:fs";
import { imageSize } from "./imageSize";
import bookmetaJson from "../prisma/bookmeta.json";

type Meta = { cover?: string; coverSource?: string };
const bookmeta = bookmetaJson as Record<string, Meta>;

export type CoverAudit = {
  slug: string;
  url: string;
  source: string;
  ok: boolean;
  width: number | null;
  height: number | null;
  bytes: number;
  note?: string;
};

async function probe(slug: string, meta: Meta): Promise<CoverAudit> {
  const url = meta.cover!;
  const source = meta.coverSource ?? "unknown";
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(20000),
      headers: { "User-Agent": "DojoBooks cover audit (contact: site admin)" },
    });
    if (!res.ok) {
      return { slug, url, source, ok: false, width: null, height: null, bytes: 0, note: `HTTP ${res.status}` };
    }
    const buf = new Uint8Array(await res.arrayBuffer());
    const size = imageSize(buf);
    if (!size) {
      return { slug, url, source, ok: false, width: null, height: null, bytes: buf.length, note: "unparseable image" };
    }
    return { slug, url, source, ok: true, width: size.width, height: size.height, bytes: buf.length };
  } catch (e) {
    return { slug, url, source, ok: false, width: null, height: null, bytes: 0, note: `fetch failed: ${(e as Error).message}` };
  }
}

async function main() {
  const entries = Object.entries(bookmeta).filter(([, m]) => m.cover);
  console.log(`Probing ${entries.length} covers…`);
  const results: CoverAudit[] = [];
  const queue = [...entries];
  const workers = Array.from({ length: 8 }, async () => {
    while (queue.length) {
      const [slug, meta] = queue.shift()!;
      results.push(await probe(slug, meta));
    }
  });
  await Promise.all(workers);
  results.sort((a, b) => a.slug.localeCompare(b.slug));

  writeFileSync(
    new URL("../prisma/coveraudit.json", import.meta.url),
    JSON.stringify(results, null, 2) + "\n"
  );

  const broken = results.filter((r) => !r.ok);
  const lowRes = results.filter((r) => r.ok && (r.width ?? 0) < 300);
  console.log(
    `ok: ${results.length - broken.length} | broken: ${broken.length} | low-res (<300px wide): ${lowRes.length}`
  );
  for (const r of [...broken, ...lowRes]) {
    console.log(`  ${r.slug}: ${r.ok ? `${r.width}x${r.height}` : r.note} [${r.source}]`);
  }
}

main();
