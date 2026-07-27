// One-off data-prep: download author portraits from Wikipedia/Wikimedia
// Commons — ONLY when the article clearly matches the author and the image
// license is clearly free (public domain / CC0 / CC BY / CC BY-SA). Images are
// stored locally under public/authors/ and credited in prisma/authorimages.json
// (lib/authors.ts renders the attribution). Authors without a clearly-licensed
// image keep the branded placeholder and appear in docs/metadata-needed.md.
// Run with: npx tsx scripts/fetch-author-images.ts   (needs internet)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const UA = "DojoBooks/1.0 (chess book library; author image data-prep script)";

// Our author slug -> English Wikipedia article title. Curated by hand — only
// unambiguous matches. Do NOT add guesses; a wrong article means a wrong face.
const WIKI_TITLES: Record<string, string> = {
  "alex-yermolinsky": "Alex Yermolinsky",
  "alexander-alekhine": "Alexander Alekhine",
  "alexei-shirov": "Alexei Shirov",
  "anatoly-karpov": "Anatoly Karpov",
  "andrei-volokitin": "Andriy Volokitin",
  "aron-nimzowitsch": "Aron Nimzowitsch",
  "axel-smith": "Axel Smith (chess player)",
  "bobby-fischer": "Bobby Fischer",
  "boris-gelfand": "Boris Gelfand",
  "cyrus-lakdawala": "Cyrus Lakdawala",
  "david-bronstein": "David Bronstein",
  "david-navara": "David Navara",
  "david-smerdon": "David Smerdon",
  "eugene-perelshteyn": "Eugene Perelshteyn",
  "garry-kasparov": "Garry Kasparov",
  "grigory-levenfish": "Grigory Levenfish",
  "hans-tikkanen": "Hans Tikkanen",
  "irving-chernev": "Irving Chernev",
  "jacob-aagaard": "Jacob Aagaard",
  "jan-markos": "Ján Markoš",
  "jeremy-silman": "Jeremy Silman",
  "jesse-kraai": "Jesse Kraai",
  "jesus-de-la-villa": "Jesús de la Villa",
  "johan-hellsten": "Johan Hellsten",
  "john-donaldson": "John Donaldson (chess player)",
  "john-nunn": "John Nunn",
  "john-shaw": "John Shaw (chess player)",
  "john-watson": "John L. Watson",
  "jonathan-rowson": "Jonathan Rowson",
  "kostya-kavutskiy": "Kostya Kavutskiy",
  "laszlo-polgar": "László Polgár",
  "lev-psakhis": "Lev Psakhis",
  "mark-dvoretsky": "Mark Dvoretsky",
  "mauricio-flores-rios": "Mauricio Flores Ríos",
  "michael-adams": "Michael Adams (chess player)",
  "michael-stean": "Michael Stean",
  "mikhail-tal": "Mikhail Tal",
  "murray-chandler": "Murray Chandler",
  "mykhaylo-oleksiyenko": "Mykhaylo Oleksiyenko",
  "nick-de-firmian": "Nick de Firmian",
  "richard-reti": "Richard Réti",
  "romain-edouard": "Romain Édouard",
  "sam-shankland": "Sam Shankland",
  "susan-polgar": "Susan Polgar",
  "svetozar-gligoric": "Svetozar Gligorić",
  "valeri-beim": "Valeri Beim",
  "vasily-smyslov": "Vasily Smyslov",
  "viktor-korchnoi": "Viktor Korchnoi",
  "vladimir-kramnik": "Vladimir Kramnik",
  "vladimir-vukovic": "Vladimir Vuković",
  "vlastimil-hort": "Vlastimil Hort",
  "vlastimil-jansa": "Vlastimil Jansa",
  "willy-hendriks": "Willy Hendriks",
  "yasser-seirawan": "Yasser Seirawan",
  "yuri-averbakh": "Yuri Averbakh",
  // Authors added with the 2026-07-11 playlist-completion books.
  "efim-geller": "Efim Geller",
  "mark-taimanov": "Mark Taimanov",
  "sally-rooney": "Sally Rooney",
  "danny-rensch": "Danny Rensch",
  "igor-zaitsev": "Igor Zaitsev", // article exists but has no lead image (checked 2026-07-11)
  "john-healy": "John Healy (author)", // article exists but has no lead image (checked 2026-07-11)
  // Daaim Shabazz has no English Wikipedia article (checked 2026-07-11).
};

// These files/credits were reviewed and added outside the automated Wikipedia
// pass. Preserve them when regenerating authorimages.json.
const MANUAL_IMAGE_SLUGS = new Set([
  "eugene-perelshteyn",
  "kostya-kavutskiy",
  "johan-hellsten",
  "vladimir-grabinsky",
]);

// Licenses we accept without a lawyer: public domain, CC0, CC BY, CC BY-SA
// (any version/region). Everything else — fair use, GFDL-only, unknown — is
// rejected and the author keeps the placeholder.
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
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Polite fetch: throttled, and backs off on 429 (honoring Retry-After).
async function politeFetch(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.status !== 429 || attempt >= 5) return res;
    const retryAfter = Number(res.headers.get("retry-after"));
    const wait = Number.isFinite(retryAfter) && retryAfter > 0
      ? retryAfter * 1000
      : 4000 * attempt;
    console.log(`  … 429, backing off ${Math.round(wait / 1000)}s`);
    await sleep(wait);
  }
}

async function api(params: Record<string, string>): Promise<unknown> {
  const url = `https://en.wikipedia.org/w/api.php?${new URLSearchParams({
    format: "json",
    ...params,
  })}`;
  const res = await politeFetch(url);
  if (!res.ok) throw new Error(`API ${res.status}`);
  await sleep(900); // stay well under rate limits
  return res.json();
}

type ImageCredit = {
  file: string;
  license: string;
  artist: string;
  source: string;
};

async function fetchOne(
  slug: string,
  title: string
): Promise<{ credit: ImageCredit; bytes: ArrayBuffer } | { reject: string }> {
  // 1) Article -> lead image (pageimage).
  const pageRes = (await api({
    action: "query",
    titles: title,
    prop: "pageimages",
    piprop: "thumbnail|name",
    pithumbsize: "600",
    redirects: "1",
  })) as {
    query?: {
      pages?: Record<
        string,
        { missing?: string; pageimage?: string; thumbnail?: { source: string } }
      >;
    };
  };
  const page = Object.values(pageRes.query?.pages ?? {})[0];
  if (!page || "missing" in page) return { reject: "no Wikipedia article found" };
  if (!page.pageimage || !page.thumbnail)
    return { reject: "article has no lead image" };

  // 2) License check on the file itself.
  const fileRes = (await api({
    action: "query",
    titles: `File:${page.pageimage}`,
    prop: "imageinfo",
    iiprop: "extmetadata|url",
  })) as {
    query?: {
      pages?: Record<
        string,
        {
          imageinfo?: {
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
  if (!license) return { reject: "no license metadata on image" };
  if (!licenseIsFree(license)) return { reject: `license not clearly free (${license})` };

  // 3) Download the thumbnail.
  const thumbUrl = page.thumbnail.source;
  const imgRes = await politeFetch(thumbUrl);
  if (!imgRes.ok) return { reject: `image download failed (HTTP ${imgRes.status})` };
  const bytes = await imgRes.arrayBuffer();
  if (bytes.byteLength < 2000) return { reject: "image download too small" };

  const ext = thumbUrl.match(/\.(jpe?g|png)(?:$|\?)/i)?.[1]?.toLowerCase() ?? "jpg";
  return {
    credit: {
      file: `${slug}.${ext === "jpeg" ? "jpg" : ext}`,
      license,
      artist: stripHtml(meta?.Artist?.value ?? "").slice(0, 120) || "Unknown",
      source: info?.descriptionurl ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    },
    bytes,
  };
}

async function main() {
  mkdirSync(new URL("../public/authors/", import.meta.url), { recursive: true });
  const existing = JSON.parse(
    readFileSync(new URL("../prisma/authorimages.json", import.meta.url), "utf8")
  ) as { images?: Record<string, ImageCredit> };
  const images: Record<string, ImageCredit> = Object.fromEntries(
    Object.entries(existing.images ?? {}).filter(([slug]) =>
      MANUAL_IMAGE_SLUGS.has(slug)
    )
  );
  const rejected: Record<string, string> = {};

  for (const [slug, title] of Object.entries(WIKI_TITLES)) {
    if (MANUAL_IMAGE_SLUGS.has(slug) && images[slug]) {
      console.log(`· ${slug}: keeping reviewed manual image`);
      continue;
    }
    try {
      const result = await fetchOne(slug, title);
      if ("reject" in result) {
        rejected[slug] = result.reject;
        console.log(`· ${slug}: ${result.reject}`);
      } else {
        writeFileSync(
          new URL(`../public/authors/${result.credit.file}`, import.meta.url),
          Buffer.from(result.bytes)
        );
        images[slug] = result.credit;
        console.log(`✓ ${slug} (${result.credit.license})`);
      }
    } catch (e) {
      rejected[slug] = `fetch failed: ${(e as Error).message}`;
      console.log(`✗ ${slug}: ${(e as Error).message}`);
    }
    await sleep(400);
  }

  writeFileSync(
    new URL("../prisma/authorimages.json", import.meta.url),
    JSON.stringify({ images, rejected }, null, 2) + "\n"
  );
  console.log(
    `\nSaved ${Object.keys(images).length} images, rejected ${Object.keys(rejected).length}. -> prisma/authorimages.json + public/authors/`
  );
}

main();
