// One-off data-prep: resolve a real cover + metadata for each book.
// Priority: Forward Chess product page (cover + publisher/pages/year + FC link),
// then Open Library cover. Writes prisma/bookmeta.json (committed static data).
// Run with: npx tsx scripts/fetch-covers.ts
import { writeFileSync } from "node:fs";
import { imageSize } from "./imageSize";
import { books as coreBooks, slugify } from "../prisma/booksData";
import { programBooks } from "../prisma/programBooksData";

const books = [...coreBooks, ...programBooks];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Meta = {
  cover: string;
  coverSource: "forwardchess" | "openlibrary" | "manual";
  forwardChessUrl?: string;
  publisher?: string;
  pages?: number;
  year?: number;
};

// Forward Chess uses some irregular slugs — map our slug -> the real FC slug.
const FC_OVERRIDE: Record<string, string> = {
  "checkmate-patterns-manual": "the-checkmate-patterns-manual",
  "the-secret-ingredient-to-winning-at-chess": "the-secret-ingredient",
  "advanced-chess-tactics": "advanced-chess-tactics2nd-edition",
  "think-like-a-super-gm": "think-like-a-super--g-m",
  "coaching-kasparov-year-by-year-and-move-by-move":
    "coaching-kasparov-volume-i-the-whizz--kid1973-1981",
};

// Books not on Forward Chess or Open Library — verified cover from a retailer CDN.
const MANUAL_COVERS: Record<string, string> = {
  "bobby-fischer-and-his-world":
    "https://chess.co.uk/cdn/shop/products/bobby-fischer-and-his-world_1024x.jpg?v=1607972875",
  "rewire-your-chess-brain":
    "https://chess4less.com/cdn/shop/products/rewire_20brain.jpg?v=1619022263",
};

async function verify(url: string): Promise<boolean> {
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (!r.ok) return false;
    if (!(r.headers.get("content-type") || "").startsWith("image/")) return false;
    return (await r.arrayBuffer()).byteLength > 3000;
  } catch {
    return false;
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
      if (!(await verify(og))) continue;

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

// Measure an Open Library cover candidate; null when broken/unparseable.
async function olCoverWidth(url: string): Promise<number | null> {
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (!r.ok) return null;
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.byteLength < 3000) return null;
    return imageSize(buf)?.width ?? null;
  } catch {
    return null;
  }
}

const OL_GOOD_WIDTH = 400; // accept immediately at or above this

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
    search({ q: `${title} ${author}` }),
    search({ title: mainTitle, author: firstAuthor }),
    search({ q: `${mainTitle} ${authorLast}` }),
  ];
  // Probe every candidate edition and keep the largest scan — the first hit is
  // often a thumbnail-grade scan while another edition has a real cover.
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

async function main() {
  const meta: Record<string, Meta> = {};
  const missing: string[] = [];

  for (const book of books) {
    const slug = slugify(book.title);
    let m = await tryForwardChess(book.title);
    if (!m) {
      const ol = await openLibraryCover(book.title, book.author);
      if (ol) m = { cover: ol, coverSource: "openlibrary" };
    }
    if (!m && MANUAL_COVERS[slug] && (await verify(MANUAL_COVERS[slug]))) {
      m = { cover: MANUAL_COVERS[slug], coverSource: "manual" };
    }
    if (m) {
      meta[slug] = m;
      console.log(`✓ [${m.coverSource}] ${book.title}`);
    } else {
      missing.push(book.title);
      console.log(`· (no cover) ${book.title}`);
    }
    await sleep(150);
  }

  writeFileSync(
    new URL("../prisma/bookmeta.json", import.meta.url),
    JSON.stringify(meta, null, 2) + "\n"
  );
  const fc = Object.values(meta).filter((m) => m.coverSource === "forwardchess").length;
  console.log(
    `\nCovers: ${Object.keys(meta).length}/${books.length} (Forward Chess: ${fc}, Open Library: ${
      Object.keys(meta).length - fc
    }). Missing: ${missing.length}`
  );
  if (missing.length) console.log("Missing:\n  " + missing.join("\n  "));
}

main();
