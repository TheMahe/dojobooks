import { slugify, type BookWithStats } from "./books";
import publisherlogosJson from "@/prisma/publisherlogos.json";

// Publisher logo marks mirrored from each publisher's own site by
// scripts/fetch-publisher-logos.ts. Missing entries render the monogram.
export const PUBLISHER_LOGOS: Record<string, string> =
  publisherlogosJson as Record<string, string>;

// Publisher browsing is derived at render time from the books table. Books
// whose publisher we haven't verified yet are grouped under "Unknown" (the
// seed also stores "Unknown" for them) and listed in docs/metadata-needed.md.

export const UNKNOWN_PUBLISHER = "Unknown";

export type PublisherSummary = {
  name: string;
  slug: string;
  bookCount: number;
  programCount: number;
  videoCount: number;
};

export function publisherName(book: BookWithStats): string {
  return book.publisher?.trim() || UNKNOWN_PUBLISHER;
}

export function getPublishers(books: BookWithStats[]): PublisherSummary[] {
  const map = new Map<string, PublisherSummary>();
  for (const book of books) {
    const name = publisherName(book);
    const slug = slugify(name);
    const entry = map.get(slug) ?? {
      name,
      slug,
      bookCount: 0,
      programCount: 0,
      videoCount: 0,
    };
    entry.bookCount += 1;
    if (book.isProgramBook) entry.programCount += 1;
    if (book.dojoVideoUrl) entry.videoCount += 1;
    map.set(slug, entry);
  }
  // Alphabetical, with the "Unknown" bucket always last.
  return [...map.values()].sort((a, b) => {
    if (a.name === UNKNOWN_PUBLISHER) return 1;
    if (b.name === UNKNOWN_PUBLISHER) return -1;
    return a.name.localeCompare(b.name);
  });
}

export function getTopPublishers(
  books: BookWithStats[],
  count: number
): PublisherSummary[] {
  return getPublishers(books)
    .filter((p) => p.name !== UNKNOWN_PUBLISHER)
    .sort(
      (a, b) =>
        b.bookCount - a.bookCount ||
        b.programCount - a.programCount ||
        a.name.localeCompare(b.name)
    )
    .slice(0, count);
}

export function getPublisherBySlug(
  books: BookWithStats[],
  slug: string
): { publisher: PublisherSummary; books: BookWithStats[] } | null {
  const publisherBooks = books.filter(
    (b) => slugify(publisherName(b)) === slug
  );
  if (publisherBooks.length === 0) return null;
  const summary = getPublishers(publisherBooks).find((p) => p.slug === slug);
  if (!summary) return null;
  return { publisher: summary, books: publisherBooks };
}
