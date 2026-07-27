// Generates affiliate-links-needed.md, program-books-needed-review.md,
// all-books.md, and metadata-needed.md under docs/ from the same static
// data the seed uses.
// Run with: npx tsx scripts/generate-reports.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { books as coreBooks, manualAffiliate, manualMeta, slugify } from "../prisma/booksData";
import { programBooks } from "../prisma/programBooksData";
import { programAssignments } from "../prisma/programAssignments";
import { AUTHOR_IMAGES, AUTHOR_IMAGE_REJECTED, splitAuthors } from "../lib/authors";
import bookmetaJson from "../prisma/bookmeta.json";
import videometaJson from "../prisma/videometa.json";
import coverauditJson from "../prisma/coveraudit.json";

type CoverAudit = {
  slug: string;
  url: string;
  source: string;
  ok: boolean;
  width: number | null;
  height: number | null;
  note?: string;
};
const docsDir = new URL("../docs/", import.meta.url);
mkdirSync(docsDir, { recursive: true });

const coveraudit = coverauditJson as CoverAudit[];
const LOW_RES_WIDTH = 300;

const bookmeta = bookmetaJson as Record<
  string,
  { cover?: string; publisher?: string }
>;
const videometa = videometaJson as Record<
  string,
  { duration?: string; amazonLinks: string[]; affiliateUrl?: string }
>;

const all = [...coreBooks, ...programBooks].map((b) => {
  const slug = slugify(b.title);
  const videoId = b.dojoVideoUrl?.match(/v=([\w-]{11})/)?.[1];
  const vm = videoId ? videometa[videoId] : undefined;
  return {
    ...b,
    slug,
    hasCover: Boolean(bookmeta[slug]?.cover),
    publisher: bookmeta[slug]?.publisher ?? manualMeta[slug]?.publisher,
    affiliateUrl: manualAffiliate[slug] ?? vm?.affiliateUrl,
    ambiguousLinks: vm ? vm.amazonLinks.length : 0,
    isProgram: Boolean(programAssignments[slug]),
  };
});

// ── docs/affiliate-links-needed.md ────────────────────────────────────────────────
const missing = all.filter((b) => !b.affiliateUrl);
const affLines: string[] = [
  "# Affiliate links needed",
  "",
  "Books without a verified Amazon affiliate link. Links come from URLs supplied",
  "or verified by the DojoBooks team, or from a book's matching ChessDojo review",
  "video when it contains one unambiguous Amazon link. Nothing is guessed.",
  "",
  `Books with a verified affiliate link: **${all.length - missing.length} / ${all.length}**`,
  "",
  "| Title | Author | ChessDojo video | Status |",
  "| --- | --- | --- | --- |",
];
for (const b of missing.sort((a, z) => a.title.localeCompare(z.title))) {
  const video = b.dojoVideoUrl ? `[yes](${b.dojoVideoUrl})` : "no";
  const status =
    b.dojoVideoUrl && b.ambiguousLinks > 1
      ? `needs affiliate link (video description has ${b.ambiguousLinks} Amazon links — pick manually)`
      : "needs affiliate link";
  affLines.push(`| ${b.title} | ${b.author} | ${video} | ${status} |`);
}
writeFileSync(
  new URL("../docs/affiliate-links-needed.md", import.meta.url),
  affLines.join("\n") + "\n"
);

// ── docs/program-books-needed-review.md ───────────────────────────────────────────
const progLines: string[] = [
  "# Program books — manual review needed",
  "",
  "Items from the official ChessDojo program list that need a human check.",
  "",
];

const flagged = all.filter(
  (b) => b.isProgram && (b.needsProgramReview || !b.hasCover || !b.affiliateUrl)
);
progLines.push("| Title | Author | Needs |", "| --- | --- | --- |");
for (const b of flagged.sort((a, z) => a.title.localeCompare(z.title))) {
  const needs: string[] = [];
  if (b.needsProgramReview)
    needs.push("verify title/edition & material type" + (b.materialType ? ` (currently: ${b.materialType})` : ""));
  if (!b.hasCover) needs.push("cover");
  if (!b.affiliateUrl) needs.push("affiliate link");
  progLines.push(`| ${b.title} | ${b.author} | ${needs.join("; ")} |`);
}

progLines.push(
  "",
  "Notes:",
  "- Program assignments themselves come 1:1 from the official list (prisma/programAssignments.ts) — spot-check against the source when it updates.",
  "- \"Practical Rook Endings\" (Korchnoi) is listed in the program as \"Practical Rook Endgames\" — same book, title variant kept from the original edition.",
  "- \"Van Perlo's Endgame Tactics\" is listed in the program as \"Endgame Tactics\" — same book.",
  "- Descriptions for newly added program books are original but brief — expand the marquee ones over time."
);
writeFileSync(
  new URL("../docs/program-books-needed-review.md", import.meta.url),
  progLines.join("\n") + "\n"
);

// ── docs/all-books.md ─────────────────────────────────────────────────────────────
// Full list of every book on the site, to help source affiliate links.
const amazonSearch = (title: string, author: string) =>
  `https://www.amazon.com/s?k=${encodeURIComponent(`${title} ${author} chess book`)}`;

const sorted = [...all].sort((a, z) => a.title.localeCompare(z.title));
const allLines: string[] = [
  "# All DojoBooks books",
  "",
  `${all.length} books total · ${all.length - missing.length} with a verified affiliate link · ${missing.length} still need one.`,
  "",
  "The \"Amazon search\" column is a ready-made search that lands on the book — use it",
  "to find the product page, then paste the real affiliate link into the book data.",
  "",
  "| # | Title | Author | Program | ChessDojo video | Affiliate link | Amazon search |",
  "| --- | --- | --- | --- | --- | --- | --- |",
];
sorted.forEach((b, i) => {
  const program = b.isProgram ? "✓" : "";
  const video = b.dojoVideoUrl ? `[video](${b.dojoVideoUrl})` : "—";
  const aff = b.affiliateUrl ? `[link](${b.affiliateUrl})` : "**needed**";
  const search = `[search](${amazonSearch(b.title, b.author)})`;
  allLines.push(
    `| ${i + 1} | ${b.title} | ${b.author} | ${program} | ${video} | ${aff} | ${search} |`
  );
});
writeFileSync(
  new URL("../docs/all-books.md", import.meta.url),
  allLines.join("\n") + "\n"
);

// ── docs/metadata-needed.md ───────────────────────────────────────────────────────
// Per-book metadata gaps. "Dojo video" and "Program" are informational — not
// every book gets a review video or a program assignment.
const authorImageMissing = (author: string) =>
  splitAuthors(author).some((name) => !AUTHOR_IMAGES[slugify(name)]);

const gaps = all.filter(
  (b) =>
    !b.publisher ||
    !b.hasCover ||
    authorImageMissing(b.author) ||
    !b.affiliateUrl ||
    !b.dojoVideoUrl ||
    !b.isProgram
);
const counts = {
  publisher: all.filter((b) => !b.publisher).length,
  cover: all.filter((b) => !b.hasCover).length,
  affiliate: all.filter((b) => !b.affiliateUrl).length,
  video: all.filter((b) => !b.dojoVideoUrl).length,
  program: all.filter((b) => !b.isProgram).length,
};
const authorsWithoutImage = [
  ...new Set(all.flatMap((b) => splitAuthors(b.author))),
]
  .filter((name) => !AUTHOR_IMAGES[slugify(name)])
  .sort((a, z) => a.localeCompare(z));

const metaLines: string[] = [
  "# Metadata needed",
  "",
  "Per-book metadata gaps, from the same static data the seed uses.",
  "Regenerate with: `npx tsx scripts/generate-reports.ts`",
  "",
  `- Publisher missing (stored as "Unknown"): **${counts.publisher} / ${all.length}**`,
  `- Cover missing: **${counts.cover} / ${all.length}**`,
  `- Affiliate link missing: **${counts.affiliate} / ${all.length}** (see affiliate-links-needed.md — never invent links)`,
  `- No ChessDojo video attached: **${counts.video} / ${all.length}** (informational — not every book has a review)`,
  `- Not a program book: **${counts.program} / ${all.length}** (informational — core library books)`,
  `- Authors without an image: **${authorsWithoutImage.length}** (all render the branded placeholder)`,
  "",
  "| Title | Publisher | Cover | Author image | Affiliate link | Dojo video | Program |",
  "| --- | --- | --- | --- | --- | --- | --- |",
];
for (const b of [...gaps].sort((a, z) => a.title.localeCompare(z.title))) {
  const mark = (ok: boolean) => (ok ? "✓" : "**missing**");
  metaLines.push(
    `| ${b.title} | ${mark(Boolean(b.publisher))} | ${mark(b.hasCover)} | ${mark(
      !authorImageMissing(b.author)
    )} | ${mark(Boolean(b.affiliateUrl))} | ${b.dojoVideoUrl ? "✓" : "—"} | ${
      b.isProgram ? "✓" : "—"
    } |`
  );
}
// Cover quality (from scripts/audit-covers.ts → prisma/coveraudit.json).
const bySlugTitle = new Map(all.map((b) => [b.slug, b]));
const coverIssues = coveraudit.filter(
  (c) => !c.ok || (c.width ?? 0) < LOW_RES_WIDTH
);
const noCover = all.filter((b) => !b.hasCover);
metaLines.push(
  "",
  "## Cover quality",
  "",
  `Audited ${coveraudit.length} covers with \`npx tsx scripts/audit-covers.ts\` (re-run after changing covers).`,
  `Issues: **${coverIssues.length}** low-res/broken + **${noCover.length}** missing (branded placeholder shown).`,
  "",
  "| Book | Current cover status | Needs | Possible source |",
  "| --- | --- | --- | --- |"
);
for (const c of coverIssues) {
  const book = bySlugTitle.get(c.slug);
  const title = book?.title ?? c.slug;
  const status = c.ok
    ? `low-res ${c.width}×${c.height} (${c.source})`
    : `broken: ${c.note} (${c.source})`;
  const source = book?.publisher
    ? `publisher page (${book.publisher})`
    : "publisher page / Forward Chess";
  metaLines.push(`| ${title} | ${status} | high-res cover | ${source} |`);
}
for (const b of noCover.sort((a, z) => a.title.localeCompare(z.title))) {
  const source = b.publisher
    ? `publisher page (${b.publisher})`
    : "publisher / retailer product page";
  metaLines.push(`| ${b.title} | no cover (placeholder) | cover | ${source} |`);
}
metaLines.push(
  "",
  "Rules: keep the 2:3 `object-contain` presentation, never stretch or crop, never",
  "hotlink from unreliable sites, and prefer official publisher/product images.",
  "If nothing trustworthy exists, the branded placeholder stays."
);

metaLines.push(
  "",
  "## Missing author images",
  "",
  "Images come from `scripts/fetch-author-images.ts` (Wikipedia/Commons, clearly",
  "free licenses only) into `public/authors/`. Authors below have no image —",
  "either the source was rejected (reason shown) or no safe source is known.",
  "Never use random/unlicensed images; the branded placeholder stays until then.",
  ""
);
for (const name of authorsWithoutImage) {
  const reason =
    AUTHOR_IMAGE_REJECTED[slugify(name)] ??
    "no clearly-licensed source identified yet";
  metaLines.push(`- ${name} — ${reason}`);
}
writeFileSync(
  new URL("../docs/metadata-needed.md", import.meta.url),
  metaLines.join("\n") + "\n"
);

console.log(
  `docs/affiliate-links-needed.md: ${missing.length} books | docs/program-books-needed-review.md: ${flagged.length} rows | docs/all-books.md: ${all.length} books | docs/metadata-needed.md: ${gaps.length} rows`
);
