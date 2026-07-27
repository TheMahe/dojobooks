import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "./prisma";
import { matchesText } from "./search";
import { DEFAULT_SORT, SortValue, strengthOrder } from "./constants";

export const BOOKS_CACHE_TAG = "dojobooks-catalog";
const includeSampleReviews =
  process.env.NODE_ENV !== "production" &&
  process.env.SEED_DEMO_REVIEWS === "1";
const verifiedReviewWhere = includeSampleReviews
  ? undefined
  : { user: { accounts: { some: {} } } };

// The catalog is curated and changes rarely, so reuse the Prisma result across
// requests. React cache() then deduplicates calls made by the navbar and page in
// the same render. Review writes invalidate this tag in app/actions.ts.
const fetchAllBooksPersisted = unstable_cache(
  () =>
    prisma.book.findMany({
      include: { reviews: { where: verifiedReviewWhere } },
    }),
  [
    "dojobooks-catalog-v2",
    includeSampleReviews ? "with-samples" : "verified-only",
  ],
  { tags: [BOOKS_CACHE_TAG], revalidate: 300 }
);

const fetchAllBooksRaw = cache(fetchAllBooksPersisted);

export type BookWithReviews = Prisma.BookGetPayload<{
  include: { reviews: true };
}>;

export type BookWithStats = BookWithReviews & {
  avgRating: number;
  reviewCount: number;
};

export type ReviewWithUser = Prisma.ReviewGetPayload<{
  include: { user: true };
}>;

export type BookDetail = Prisma.BookGetPayload<{
  include: { reviews: { include: { user: true } } };
}> & {
  avgRating: number;
  reviewCount: number;
};

export function withStats(book: BookWithReviews): BookWithStats {
  const reviewCount = book.reviews.length;
  const avgRating =
    reviewCount === 0
      ? 0
      : book.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount;
  return { ...book, avgRating, reviewCount };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// Parse a JSON string[] column (programRatingRanges etc.) safely.
export function parseList(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

// The searchable text for a book: title, author, publisher, category, topics,
// rating range, difficulty, program tags (ranges + training areas), and
// ChessDojo video title.
export function bookSearchText(book: BookWithReviews): string {
  return [
    book.title,
    book.author,
    book.publisher ?? "",
    book.category,
    book.topics,
    book.strengthRange,
    book.difficulty,
    ...parseList(book.programRatingRanges),
    ...parseList(book.programCategories),
    book.isProgramBook ? "chessdojo program book" : "",
    book.dojoVideoTitle ? `${book.dojoVideoTitle} dojo review video` : "",
  ].join(" | ");
}

// Global search matcher (case-insensitive, partial, lightly typo-tolerant —
// see lib/search.ts).
export function matchesQuery(book: BookWithReviews, query: string): boolean {
  return matchesText(query, bookSearchText(book));
}

export interface BookFilters {
  q?: string;
  category?: string;
  strength?: string;
  difficulty?: string;
  publisher?: string;
  hasVideo?: boolean;
  program?: boolean;
  sort?: SortValue;
}

export async function getBooks(filters: BookFilters = {}): Promise<
  BookWithStats[]
> {
  const books = await getAllBooks();
  // Only surface books that have a real cover — no placeholder tiles in the library.
  let result = books.filter((b) => Boolean(b.coverUrl));

  const q = filters.q?.trim().toLowerCase();
  if (q) {
    result = result.filter((b) => matchesQuery(b, q));
  }

  if (filters.category) {
    result = result.filter((b) => b.category === filters.category);
  }

  if (filters.strength) {
    result = result.filter((b) => b.strengthRange === filters.strength);
  }

  if (filters.difficulty) {
    result = result.filter((b) =>
      b.difficulty.toLowerCase().includes(filters.difficulty!.toLowerCase())
    );
  }

  if (filters.publisher) {
    result = result.filter((b) => b.publisher === filters.publisher);
  }

  if (filters.hasVideo) {
    result = result.filter((b) => Boolean(b.dojoVideoUrl));
  }

  if (filters.program) {
    result = result.filter((b) => b.isProgramBook);
  }

  const sort = filters.sort ?? DEFAULT_SORT;
  result.sort((a, b) => {
    switch (sort) {
      case "reviews":
        return b.reviewCount - a.reviewCount || b.avgRating - a.avgRating;
      case "beginner":
        return (
          strengthOrder(a.strengthRange) - strengthOrder(b.strengthRange) ||
          a.title.localeCompare(b.title)
        );
      case "title":
        return a.title.localeCompare(b.title);
      case "rating":
      default:
        return b.avgRating - a.avgRating || b.reviewCount - a.reviewCount;
    }
  });

  return result;
}

// Every book on the site, including ones without a cover yet. Used by the
// author/publisher/rating browse pages, which show the full shelf (the branded
// placeholder covers the no-cover books there).
export const getAllBooks = cache(async (): Promise<BookWithStats[]> => {
  const books = await fetchAllBooksRaw();
  return books.map(withStats);
});

// All books with a ChessDojo review video attached (with or without a cover).
export async function getVideoBooks(): Promise<BookWithStats[]> {
  const books = await getAllBooks();
  return books.filter((b) => Boolean(b.dojoVideoUrl));
}

// All ChessDojo program books, including ones without a cover yet (the program
// page shows the branded placeholder rather than omitting assigned books).
export async function getProgramBooks(): Promise<BookWithStats[]> {
  const books = await getAllBooks();
  return books.filter((b) => b.isProgramBook);
}

const fetchBookBySlugPersisted = unstable_cache(
  (slug: string) =>
    prisma.book.findUnique({
      where: { slug },
      include: {
        reviews: {
          where: verifiedReviewWhere,
          include: { user: true },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
  [
    "dojobooks-book-detail-v2",
    includeSampleReviews ? "with-samples" : "verified-only",
  ],
  { tags: [BOOKS_CACHE_TAG], revalidate: 300 }
);

const fetchBookBySlugRaw = cache(fetchBookBySlugPersisted);

export async function getBookBySlug(
  slug: string
): Promise<BookDetail | null> {
  const book = await fetchBookBySlugRaw(slug);
  if (!book) return null;
  const reviewCount = book.reviews.length;
  const avgRating =
    reviewCount === 0
      ? 0
      : book.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount;
  return { ...book, avgRating, reviewCount };
}
