import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";
import { books as coreBooks, manualAffiliate, manualMeta, slugify } from "./booksData";
import { programBooks } from "./programBooksData";
import { programAssignments } from "./programAssignments";
import bookmetaJson from "./bookmeta.json";
import videometaJson from "./videometa.json";
import localcoversJson from "./localcovers.json";

type Meta = {
  cover: string;
  coverSource: string;
  forwardChessUrl?: string;
  publisher?: string;
  pages?: number;
  year?: number;
};
type VideoMeta = { duration?: string; amazonLinks: string[]; affiliateUrl?: string };

const bookmeta = bookmetaJson as Record<string, Meta>;
const videometa = videometaJson as Record<string, VideoMeta>;
// Covers mirrored into public/covers/ by scripts/download-covers.ts — local
// paths load instantly and don't depend on third-party hosts.
const localcovers = localcoversJson as Record<string, string>;

const databaseUrl = process.env.DATABASE_URL ?? "file:./dev.db";
const adapter = new PrismaBetterSqlite3({ url: databaseUrl });
const prisma = new PrismaClient({ adapter });

const amazonSearch = (title: string, author: string) =>
  `https://www.amazon.com/s?k=${encodeURIComponent(`${title} ${author} chess book`)}`;

async function main() {
  console.log("🌱 Syncing the DojoBooks catalog...");
  const seedDemoReviews = process.env.SEED_DEMO_REVIEWS === "1";

  const allBooks = [...coreBooks, ...programBooks];

  let videoCount = 0;
  let coverCount = 0;
  let programCount = 0;
  let affiliateCount = 0;
  const noCover: string[] = [];
  const reviewEntries: { bookId: number; name: string; rating: number; text: string }[] = [];

  for (const { reviews, materialType, needsProgramReview, ...book } of allBooks) {
    const slug = slugify(book.title);
    const meta = bookmeta[slug];
    const mm = manualMeta[slug];

    const coverUrl = localcovers[slug] ?? meta?.cover ?? null;
    const forwardChessUrl = meta?.forwardChessUrl ?? null;
    // Unverified publishers get "Unknown" so publisher browsing covers every
    // book; they're listed in docs/metadata-needed.md until verified.
    const publisher = meta?.publisher ?? mm?.publisher ?? "Unknown";
    const pages = (meta?.pages || mm?.pages) ?? null;
    const year = meta?.year ?? mm?.year ?? null;
    const format =
      materialType === "chessable"
        ? "Chessable course"
        : materialType === "course"
          ? "Digital course"
          : materialType === "article"
            ? "Article"
            : materialType === "unknown"
              ? "Format to verify"
              : forwardChessUrl
                ? "Physical & Digital"
                : "Physical";

    // Manually maintained links take priority over links auto-extracted from
    // the matching review-video description.
    const videoId = book.dojoVideoUrl?.match(/v=([\w-]{11})/)?.[1];
    const vm = videoId ? videometa[videoId] : undefined;
    const affiliateUrl = manualAffiliate[slug] ?? vm?.affiliateUrl ?? null;
    const affiliateSource = manualAffiliate[slug]
      ? "manually-added"
      : vm?.affiliateUrl
        ? "video-description"
        : "missing";
    const needsAffiliateLink = !affiliateUrl;
    const dojoVideoDuration = vm?.duration ?? null;

    // Program assignment (source of truth: programAssignments.ts).
    const assignments = programAssignments[slug];
    const isProgramBook = Boolean(assignments);
    const programRatingRanges = assignments
      ? JSON.stringify([...new Set(assignments.map((a) => a.range))])
      : null;
    const programCategories = assignments
      ? JSON.stringify([...new Set(assignments.map((a) => a.category))])
      : null;
    const programNotes = assignments
      ? JSON.stringify(
          assignments.filter((a) => a.note).map((a) => `${a.range}: ${a.note}`)
        )
      : null;

    const data = {
      ...book,
      slug,
      coverUrl,
      publisher,
      pages,
      year,
      format,
      forwardChessUrl,
      amazonUrl: amazonSearch(book.title, book.author),
      affiliateUrl,
      affiliateSource,
      needsAffiliateLink,
      dojoVideoDuration,
      isProgramBook,
      programRatingRanges,
      programCategories,
      programNotes,
      programSource: isProgramBook ? "ChessDojo program" : null,
      needsProgramReview: needsProgramReview ?? false,
      materialType: materialType ?? "book",
    };

    // Production-safe and repeatable: update the curated catalog in place so
    // Book ids, reviews, users, accounts, and sessions are preserved.
    const created = await prisma.book.upsert({
      where: { slug },
      create: data,
      update: data,
    });

    if (coverUrl) coverCount++;
    else noCover.push(book.title);
    if (book.dojoVideoUrl) videoCount++;
    if (isProgramBook) programCount++;
    if (affiliateUrl) affiliateCount++;

    if (seedDemoReviews) {
      for (const r of reviews ?? []) {
        reviewEntries.push({ bookId: created.id, ...r });
      }
    }
  }

  // Optional sample data for local demos only. Production-like seeds omit it so
  // sample ratings are never presented as real community social proof.
  const names = [...new Set(reviewEntries.map((r) => r.name))];
  const userIdByName = new Map<string, string>();
  for (const name of names) {
    const user =
      (await prisma.user.findFirst({ where: { name } })) ??
      (await prisma.user.create({ data: { name } }));
    userIdByName.set(name, user.id);
  }
  for (const r of reviewEntries) {
    const userId = userIdByName.get(r.name)!;
    await prisma.review.upsert({
      where: { bookId_userId: { bookId: r.bookId, userId } },
      create: { bookId: r.bookId, userId, rating: r.rating, text: r.text },
      update: { rating: r.rating, text: r.text },
    });
  }

  console.log(
    `✅ Synced ${allBooks.length} books — ${programCount} program books, ${coverCount} with covers, ${videoCount} with ChessDojo videos, ${affiliateCount} with affiliate links${seedDemoReviews ? ` — plus ${names.length} sample users and ${reviewEntries.length} sample reviews` : " — existing user data preserved"}.`
  );
  if (noCover.length) console.log(`⚠️  No cover yet: ${noCover.join(", ")}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
