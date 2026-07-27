// One-off data-prep: cover art for Chessable courses in the library. Finds the
// course page (DuckDuckGo HTML search restricted to chessable.com), verifies
// the page title mentions the author or course name, then downloads the
// course's own og:image into public/covers/ and records it in
// prisma/bookmeta.json (coverSource "chessable") + prisma/localcovers.json.
// Run with: npx tsx scripts/fetch-chessable-covers.ts   (needs internet)
import { readFileSync, writeFileSync } from "node:fs";
import { imageSize } from "./imageSize";
import { normalize } from "../lib/search";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Our slug -> search query + validation tokens (any must appear in the course
// page og:title to accept — guards against a wrong search hit). `url` pins a
// verified course URL and skips discovery.
const COURSES: Record<string, { query: string; accept: string[]; url?: string }> = {
  "visualize-1": {
    query: "visualise 1 benedictine",
    accept: ["visualise 1", "visualize 1"],
    url: "https://www.chessable.com/visualise-1/course/25695/",
  },
  "common-chess-patterns": {
    query: "common chess patterns benedictine",
    accept: ["common chess patterns"],
    url: "https://www.chessable.com/common-chess-patterns/course/13348/",
  },
  "evaluate-like-a-grandmaster": {
    query: "evaluate like a grandmaster perelshteyn",
    accept: ["evaluate like a grandmaster"],
  },
  "endgame-studies-101": {
    query: "endgame studies 101 kavutskiy",
    accept: ["endgame studies 101"],
    url: "https://www.chessable.com/endgame-studies-101/course/81472/",
  },
  "calculation": {
    query: "calculation sam shankland course",
    accept: ["calculation", "shankland"],
  },
  "excelling-at-combinational-play-2": {
    query: "excelling at combinational play 2 aagaard",
    accept: ["excelling at combinational play"],
  },
};

async function get(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(25000),
    });
    return res.ok ? res.text() : null;
  } catch {
    return null;
  }
}

async function findCourseUrl(query: string): Promise<string | null> {
  const html = await get(
    `https://html.duckduckgo.com/html/?q=${encodeURIComponent(`site:chessable.com ${query}`)}`
  );
  if (!html) return null;
  for (const m of html.matchAll(/uddg=([^&"]+)/g)) {
    const url = decodeURIComponent(m[1]);
    if (/chessable\.com\/[^/]+\/course\/\d+/.test(url)) return url.split("?")[0];
  }
  return null;
}

async function main() {
  const bookmetaUrl = new URL("../prisma/bookmeta.json", import.meta.url);
  const localcoversUrl = new URL("../prisma/localcovers.json", import.meta.url);
  const bookmeta = JSON.parse(readFileSync(bookmetaUrl, "utf8")) as Record<
    string,
    { cover: string; coverSource: string }
  >;
  const localcovers = JSON.parse(readFileSync(localcoversUrl, "utf8")) as Record<
    string,
    string
  >;

  for (const [slug, { query, accept, url }] of Object.entries(COURSES)) {
    if (bookmeta[slug]?.cover) {
      console.log(`· ${slug}: already has a cover, skipping`);
      continue;
    }
    const courseUrl = url ?? (await findCourseUrl(query));
    if (!courseUrl) {
      console.log(`✗ ${slug}: no course page found`);
      continue;
    }
    const page = await get(courseUrl);
    // The <title> is client-rendered; og:title is server-rendered — use that.
    const title =
      page?.match(
        /<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)["']/i
      )?.[1] ?? "";
    if (!page || !accept.some((t) => normalize(title).includes(normalize(t)))) {
      console.log(`✗ ${slug}: page title didn't validate ("${title.slice(0, 60)}")`);
      continue;
    }
    const og = page.match(
      /<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i
    )?.[1];
    if (!og) {
      console.log(`✗ ${slug}: no og:image on course page`);
      continue;
    }
    try {
      const res = await fetch(og, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = new Uint8Array(await res.arrayBuffer());
      const size = imageSize(buf);
      if (!size || size.width < 200) throw new Error("image too small/unparseable");
      const ext = og.match(/\.(jpe?g|png)(?:$|\?)/i)?.[1]?.toLowerCase() ?? "png";
      const file = `${slug}.${ext === "jpeg" ? "jpg" : ext}`;
      writeFileSync(
        new URL(`../public/covers/${file}`, import.meta.url),
        Buffer.from(buf)
      );
      bookmeta[slug] = { cover: og, coverSource: "chessable" };
      localcovers[slug] = `/covers/${file}`;
      console.log(`✓ ${slug} (${size.width}x${size.height}) ← ${courseUrl}`);
    } catch (e) {
      console.log(`✗ ${slug}: ${(e as Error).message}`);
    }
    await sleep(700);
  }

  writeFileSync(bookmetaUrl, JSON.stringify(bookmeta, null, 2) + "\n");
  writeFileSync(localcoversUrl, JSON.stringify(localcovers, null, 2) + "\n");
  console.log("\nUpdated prisma/bookmeta.json + prisma/localcovers.json");
}

main();
