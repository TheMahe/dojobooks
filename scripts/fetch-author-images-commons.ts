// Second-pass author images: for authors still missing a photo, search
// Wikimedia Commons directly (Commons hosts free-licensed media only; we still
// verify the license tag). A hit must contain the author's full name in the
// file title AND chess context in the title/snippet — otherwise we skip rather
// than risk the wrong person. Merges into prisma/authorimages.json.
// Run with: npx tsx scripts/fetch-author-images-commons.ts   (needs internet)
import { readFileSync, writeFileSync } from "node:fs";
import { books, slugify } from "../prisma/booksData";
import { programBooks } from "../prisma/programBooksData";
import { normalize } from "../lib/search";

const UA = "DojoBooks/1.0 (chess book library; author image data-prep script)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Pseudonymous authors have no public photo anywhere — don't even search.
const PSEUDONYMS: Record<string, string> = {
  benedictine: "pseudonymous author — no public photo exists",
  craftyraf: "pseudonymous author — no public photo exists",
};

const CHESS_CONTEXT = /chess|schach|ajedrez|szach|šah|xadrez|fide|grandmaster|olympiad|olimpiad/i;

function licenseIsFree(short: string): boolean {
  const s = short.trim().toLowerCase();
  return (
    s.includes("public domain") ||
    s === "pd" ||
    s.startsWith("pd-") ||
    s.startsWith("cc0") ||
    /^cc by(?:-sa)?(?:\s+\d+(?:\.\d+)?(?:\s+[a-z0-9-]+)*)?$/.test(s)
  );
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

async function politeFetch(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.status !== 429 || attempt >= 5) return res;
    const retryAfter = Number(res.headers.get("retry-after"));
    const wait =
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 4000 * attempt;
    console.log(`  … 429, backing off ${Math.round(wait / 1000)}s`);
    await sleep(wait);
  }
}

async function commonsApi(params: Record<string, string>): Promise<unknown> {
  const url = `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
    format: "json",
    ...params,
  })}`;
  const res = await politeFetch(url);
  if (!res.ok) throw new Error(`API ${res.status}`);
  await sleep(900);
  return res.json();
}

type ImageCredit = { file: string; license: string; artist: string; source: string };

async function searchCommons(
  slug: string,
  name: string
): Promise<{ credit: ImageCredit; bytes: ArrayBuffer } | { reject: string }> {
  const search = (await commonsApi({
    action: "query",
    list: "search",
    srnamespace: "6",
    srsearch: `"${name}" chess`,
    srlimit: "10",
  })) as { query?: { search?: { title: string; snippet: string }[] } };
  const hits = search.query?.search ?? [];
  const nameNorm = normalize(name);
  const match = hits.find((h) => {
    const titleNorm = normalize(h.title.replace(/^File:/, ""));
    return (
      titleNorm.includes(nameNorm) &&
      CHESS_CONTEXT.test(`${h.title} ${stripHtml(h.snippet)}`) &&
      /\.(jpe?g|png)$/i.test(h.title)
    );
  });
  if (!match) return { reject: "no clearly-matching photo on Wikimedia Commons" };

  const fileRes = (await commonsApi({
    action: "query",
    titles: match.title,
    prop: "imageinfo",
    iiprop: "extmetadata|url",
    iiurlwidth: "600",
  })) as {
    query?: {
      pages?: Record<
        string,
        {
          imageinfo?: {
            thumburl?: string;
            descriptionurl?: string;
            extmetadata?: Record<string, { value: string }>;
          }[];
        }
      >;
    };
  };
  const info = Object.values(fileRes.query?.pages ?? {})[0]?.imageinfo?.[0];
  const meta = info?.extmetadata;
  const license = meta?.LicenseShortName?.value ?? "";
  if (!license || !licenseIsFree(license))
    return { reject: `license not clearly free (${license || "none"})` };
  if (!info?.thumburl) return { reject: "no thumbnail available" };

  const imgRes = await politeFetch(info.thumburl);
  if (!imgRes.ok) return { reject: `image download failed (HTTP ${imgRes.status})` };
  const bytes = await imgRes.arrayBuffer();
  if (bytes.byteLength < 2000) return { reject: "image download too small" };

  const ext = info.thumburl.match(/\.(jpe?g|png)(?:$|\?)/i)?.[1]?.toLowerCase() ?? "jpg";
  return {
    credit: {
      file: `${slug}.${ext === "jpeg" ? "jpg" : ext}`,
      license,
      artist: stripHtml(meta?.Artist?.value ?? "").slice(0, 120) || "Unknown",
      source: info.descriptionurl ?? `https://commons.wikimedia.org/wiki/${match.title}`,
    },
    bytes,
  };
}

async function main() {
  const jsonUrl = new URL("../prisma/authorimages.json", import.meta.url);
  const data = JSON.parse(readFileSync(jsonUrl, "utf8")) as {
    images: Record<string, ImageCredit>;
    rejected: Record<string, string>;
  };

  const names = new Map<string, string>();
  for (const b of [...books, ...programBooks])
    for (const a of b.author.split(" & ")) names.set(slugify(a.trim()), a.trim());

  const missing = [...names.entries()].filter(([slug]) => !data.images[slug]);
  console.log(`Commons pass: ${missing.length} authors still missing an image.`);

  for (const [slug, name] of missing) {
    if (PSEUDONYMS[slug]) {
      data.rejected[slug] = PSEUDONYMS[slug];
      console.log(`· ${slug}: ${PSEUDONYMS[slug]}`);
      continue;
    }
    try {
      const result = await searchCommons(slug, name);
      if ("reject" in result) {
        data.rejected[slug] = result.reject;
        console.log(`· ${slug}: ${result.reject}`);
      } else {
        writeFileSync(
          new URL(`../public/authors/${result.credit.file}`, import.meta.url),
          Buffer.from(result.bytes)
        );
        data.images[slug] = result.credit;
        delete data.rejected[slug];
        console.log(`✓ ${slug} (${result.credit.license})`);
      }
    } catch (e) {
      data.rejected[slug] = `fetch failed: ${(e as Error).message}`;
      console.log(`✗ ${slug}: ${(e as Error).message}`);
    }
    await sleep(300);
  }

  writeFileSync(jsonUrl, JSON.stringify(data, null, 2) + "\n");
  console.log(
    `\nTotal images: ${Object.keys(data.images).length}/${names.size} authors.`
  );
}

main();
