import type { MetadataRoute } from "next";
import { books as coreBooks, slugify } from "@/prisma/booksData";
import { programBooks } from "@/prisma/programBooksData";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const staticPaths = [
  "",
  "/library",
  "/program-books",
  "/authors",
  "/publishers",
  "/ratings",
  "/videos",
  "/faq",
  "/affiliate-disclosure",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const booksBySlug = new Map(
    [...coreBooks, ...programBooks].map((book) => [slugify(book.title), book])
  );

  return [
    ...staticPaths.map((path, index) => ({
      url: absoluteUrl(path || "/"),
      changeFrequency: (index === 0 ? "weekly" : "monthly") as
        | "weekly"
        | "monthly",
      priority: index === 0 ? 1 : path === "/library" ? 0.9 : 0.7,
    })),
    ...[...booksBySlug.keys()].map((slug) => ({
      url: absoluteUrl(`/books/${slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
