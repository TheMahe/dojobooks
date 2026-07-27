// Incremental data-prep: fetch cover + metadata + video metadata ONLY for
// books/videos that are missing from prisma/bookmeta.json / videometa.json /
// localcovers.json, and MERGE the results in (existing entries are never
// touched — many were hand-verified). Use this instead of the full
// fetch-covers.ts / fetch-videometa.ts / download-covers.ts regeneration when
// adding a few books.
// Run with: npx tsx scripts/fetch-new-book-meta.ts   (needs internet)
import { mkdirSync, writeFileSync } from "node:fs";
import { imageSize } from "./imageSize";
import { books as coreBooks, slugify } from "../prisma/booksData";
import { programBooks } from "../prisma/programBooksData";
import bookmetaJson from "../prisma/bookmeta.json";
import videometaJson from "../prisma/videometa.json";
import localcoversJson from "../prisma/localcovers.json";

const books = [...coreBooks, ...programBooks];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Meta = {
  cover: string;
  coverSource: string;
  forwardChessUrl?: string;
  publisher?: string;
  pages?: number;
  year?: number;
};
type VideoMeta = { duration?: string; amazonLinks: string[]; affiliateUrl?: string };

const bookmeta = { ...(bookmetaJson as Record<string, Meta>) };
const videometa = { ...(videometaJson as Record<string, VideoMeta>) };
const localcovers = { ...(localcoversJson as Record<string, string>) };

// Forward Chess irregular slugs for the new books.
const FC_OVERRIDE: Record<string, string> = {
  "coaching-kasparov-volume-ii-the-assassin":
    "coaching-kasparov-volume-ii-the-assassin1982-1990",
};

// Amazon cover-by-ISBN10 fallback (same technique as the 2026-07-09 cover
// pass). ISBN-10s come from each book's own review-video Amazon link.
const AMAZON_ISBN10: Record<string, string> = {
  "1001-chess-exercises-for-advanced-club-players": "9083382761",
  "the-application-of-chess-theory": "1857440676",
  "the-grass-arena": "0141189592",
  "dark-squares": "1541703286",
  "turbo-charge-your-tactics-2": "1784832049",
  "i-was-a-victim-of-bobby-fischer": "1784831603",
  "attacking-the-strongpoint": "1949859134",
  "intermezzo": "0374602638",
  "triple-exclam": "0998118095",
  "evgeny-vasiukov-chess-champion-of-moscow": "5604176907",
  "coaching-kasparov-volume-ii-the-assassin": "5604176990",
};

async function fetchImage(url: string): Promise<Uint8Array | null> {
  try {
    const r = await fetch(url, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(30000),
    });
    if (!r.ok) return null;
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.byteLength < 3000 || !imageSize(buf)) return null;
    return buf;
  } catch {
    return null;
  }
}

function fcSlugVariants(title: string): string[] {
  const base = slugify(title);
  const noColon = slugify(title.split(/[:(]/)[0]);
  const override = FC_OVERRIDE[base];
  return [...new Set([override, base, noColon].filter(Boolean) as string[])];
}

async function tryForwardChess(title: string): Promise<Meta | null> {
  for (const slug of fcSlugVariants(title)) {
    const url = `https://forwardchess.com/product/${slug}`;
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      if (!r.ok) continue;
      const html = await r.text();
      const og =
        html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i)?.[1] ||
        html.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:image["']/i)?.[1];
      if (!og || !og.includes("/storage/products/")) continue;
      if (!(await fetchImage(og))) continue;

      const publisher = html
        .match(/Publisher:\s*<\/strong>\s*<a[^>]*>([^<]+)<\/a>/i)?.[1]
        ?.trim();
      const pagesStr = html.match(/Contents:\s*<\/strong>\s*([\d,]+)\s*pages/i)?.[1];
      const year = html.match(/Release date:\s*<\/strong>[^<]*?(\d{4})/i)?.[1];

      return {
        cover: og,
        coverSource: "forwardchess",
        forwardChessUrl: url,
        publisher: publisher || undefined,
        pages: pagesStr ? Number(pagesStr.replace(/,/g, "")) : undefined,
        year: year ? Number(year) : undefined,
      };
    } catch {
      /* try next variant */
    }
    await sleep(120);
  }
  return null;
}

async function olCoverWidth(url: string): Promise<number | null> {
  const buf = await fetchImage(url);
  return buf ? imageSize(buf)?.width ?? null : null;
}

const OL_GOOD_WIDTH = 400;

async function openLibraryCover(title: string, author: string): Promise<string | null> {
  const mainTitle = title.split(/[:(]/)[0].trim();
  const firstAuthor = author.split(/&|,/)[0].trim();
  const authorLast = firstAuthor.split(/\s+/).slice(-1)[0];
  const search = (params: Record<string, string>) =>
    `https://openlibrary.org/search.json?${new URLSearchParams({
      ...params,
      fields: "cover_i",
      limit: "10",
    })}`;
  const queries = [
    search({ title, author }),
    search({ title: mainTitle, author: firstAuthor }),
    search({ q: `${mainTitle} ${authorLast}` }),
  ];
  const seen = new Set<number>();
  let best: { url: string; width: number } | null = null;
  for (const q of queries) {
    try {
      const j = (await (await fetch(q)).json()) as { docs?: { cover_i?: number }[] };
      for (const d of j.docs || []) {
        if (!d.cover_i || seen.has(d.cover_i)) continue;
        seen.add(d.cover_i);
        const url = `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg`;
        const width = await olCoverWidth(url);
        await sleep(80);
        if (width == null) continue;
        if (!best || width > best.width) best = { url, width };
        if (best.width >= OL_GOOD_WIDTH) return best.url;
      }
    } catch {
      /* next */
    }
    await sleep(120);
  }
  return best?.url ?? null;
}

async function fmtVideo(videoId: string): Promise<VideoMeta> {
  const res = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=en`, {
    headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
  });
  const html = await res.text();
  const secondsM = html.match(/"lengthSeconds":"(\d+)"/);
  let duration: string | undefined;
  if (secondsM) {
    const t = Number(secondsM[1]);
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    duration =
      h > 0
        ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
        : `${m}:${String(s).padStart(2, "0")}`;
  }
  const descM = html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/);
  let amazonLinks: string[] = [];
  if (descM) {
    const desc = descM[1]
      .replace(/\\n/g, "\n")
      .replace(/\\"/g, '"')
      .replace(/\\\//g, "/")
      .replace(/\\u0026/g, "&")
      .replace(/\\\\/g, "\\");
    const linkRe =
      /https?:\/\/(?:www\.)?(?:amzn\.to|amazon\.[a-z.]{2,10})\/[^\s"'<>()\\]+/gi;
    amazonLinks = [
      ...new Set((desc.match(linkRe) ?? []).map((u) => u.replace(/[.,;]+$/, ""))),
    ].filter((u) => !/amazon\.[a-z.]+\/shop\//i.test(u));
  }
  const meta: VideoMeta = { duration, amazonLinks };
  if (amazonLinks.length === 1) meta.affiliateUrl = amazonLinks[0];
  return meta;
}

async function downloadCover(slug: string, url: string): Promise<string | null> {
  const buf = await fetchImage(url);
  if (!buf) return null;
  const extMatch = url.match(/\.(jpe?g|png|webp)(?:$|\?)/i)?.[1]?.toLowerCase();
  const ext = extMatch === "jpeg" ? "jpg" : extMatch ?? "jpg";
  const file = `${slug}.${ext}`;
  writeFileSync(new URL(`../public/covers/${file}`, import.meta.url), Buffer.from(buf));
  return `/covers/${file}`;
}

async function main() {
  mkdirSync(new URL("../public/covers/", import.meta.url), { recursive: true });

  // 1) Covers + metadata for books with no bookmeta entry yet.
  const missingBooks = books.filter((b) => !bookmeta[slugify(b.title)]);
  console.log(`Books missing metadata: ${missingBooks.length}`);
  for (const book of missingBooks) {
    const slug = slugify(book.title);
    let m = await tryForwardChess(book.title);
    if (!m) {
      const ol = await openLibraryCover(book.title, book.author);
      if (ol) m = { cover: ol, coverSource: "openlibrary" };
    }
    if (!m && AMAZON_ISBN10[slug]) {
      const url = `https://m.media-amazon.com/images/P/${AMAZON_ISBN10[slug]}.01._SCLZZZZZZZ_.jpg`;
      if (await fetchImage(url)) m = { cover: url, coverSource: "manual" };
    }
    if (m) {
      bookmeta[slug] = m;
      console.log(`✓ [${m.coverSource}] ${book.title}`);
    } else {
      console.log(`✗ (no cover found) ${book.title}`);
    }
    await sleep(150);
  }

  // 2) Mirror any bookmeta cover that has no local copy yet.
  for (const [slug, meta] of Object.entries(bookmeta)) {
    if (localcovers[slug] || !meta.cover) continue;
    const path = await downloadCover(slug, meta.cover);
    if (path) {
      localcovers[slug] = path;
      console.log(`↓ mirrored ${slug}`);
    } else {
      console.log(`✗ mirror failed ${slug} (kept remote URL)`);
    }
  }

  // 3) Video metadata for attached videos not in videometa yet.
  const ids = [
    ...new Set(
      books
        .map((b) => b.dojoVideoUrl?.match(/v=([\w-]{11})/)?.[1])
        .filter((id): id is string => Boolean(id) && !videometa[id as string])
    ),
  ];
  console.log(`Videos missing metadata: ${ids.length}`);
  for (const id of ids) {
    try {
      videometa[id] = await fmtVideo(id);
      const m = videometa[id];
      console.log(
        `${id}  dur=${m.duration ?? "?"}  amazon=${m.amazonLinks.length}${m.affiliateUrl ? "  ✓ affiliate" : ""}`
      );
    } catch (e) {
      console.log(`${id}  ERROR ${String(e).slice(0, 60)}`);
    }
    await sleep(250);
  }

  writeFileSync(
    new URL("../prisma/bookmeta.json", import.meta.url),
    JSON.stringify(bookmeta, null, 2) + "\n"
  );
  writeFileSync(
    new URL("../prisma/videometa.json", import.meta.url),
    JSON.stringify(videometa, null, 2) + "\n"
  );
  writeFileSync(
    new URL("../prisma/localcovers.json", import.meta.url),
    JSON.stringify(localcovers, null, 2) + "\n"
  );
  console.log("\nMerged bookmeta.json, videometa.json, localcovers.json.");
}

main();
