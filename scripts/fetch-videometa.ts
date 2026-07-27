// One-off data-prep: for every ChessDojo video attached to a book, fetch the
// watch page once and extract (a) the video duration and (b) Amazon links found
// in the video description. Writes prisma/videometa.json (committed static data).
// An affiliate URL is only recorded when the description contains EXACTLY ONE
// Amazon link — anything ambiguous is left for manual review. Never guessed.
// Run with: npx tsx scripts/fetch-videometa.ts
import { writeFileSync } from "node:fs";
import { books } from "../prisma/booksData";
import { programBooks } from "../prisma/programBooksData";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Meta = { duration?: string; amazonLinks: string[]; affiliateUrl?: string };

function fmtDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}

async function fetchMeta(videoId: string): Promise<Meta> {
  const res = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=en`, {
    headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
  });
  const html = await res.text();

  const secondsM = html.match(/"lengthSeconds":"(\d+)"/);
  const duration = secondsM ? fmtDuration(Number(secondsM[1])) : undefined;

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
      // The ChessDojo storefront is a generic shop link, not a link to this book.
    ].filter((u) => !/amazon\.[a-z.]+\/shop\//i.test(u));
  }

  const meta: Meta = { duration, amazonLinks };
  if (amazonLinks.length === 1) meta.affiliateUrl = amazonLinks[0];
  return meta;
}

async function main() {
  const all = [...books, ...programBooks];
  const ids = [
    ...new Set(
      all
        .map((b) => b.dojoVideoUrl?.match(/v=([\w-]{11})/)?.[1])
        .filter(Boolean) as string[]
    ),
  ];
  console.log(`Fetching metadata for ${ids.length} videos...`);

  const out: Record<string, Meta> = {};
  for (const id of ids) {
    try {
      out[id] = await fetchMeta(id);
      const m = out[id];
      console.log(
        `${id}  dur=${m.duration ?? "?"}  amazon=${m.amazonLinks.length}${m.affiliateUrl ? "  ✓ affiliate" : ""}`
      );
    } catch (e) {
      console.log(`${id}  ERROR ${String(e).slice(0, 60)}`);
      out[id] = { amazonLinks: [] };
    }
    await sleep(250);
  }

  writeFileSync(
    new URL("../prisma/videometa.json", import.meta.url),
    JSON.stringify(out, null, 2) + "\n"
  );
  const withAff = Object.values(out).filter((m) => m.affiliateUrl).length;
  console.log(`\nDone. ${withAff}/${ids.length} videos yielded an unambiguous affiliate link.`);
}

main();
