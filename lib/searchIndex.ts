import { bookSearchText, type BookWithStats } from "./books";
import { getAuthors } from "./authors";
import { getPublishers, UNKNOWN_PUBLISHER } from "./publishers";

export type SearchDoc = {
  type: "book" | "author" | "publisher";
  title: string;
  subtitle: string;
  href: string;
  text: string;
  program?: boolean;
  video?: boolean;
};

export function buildSearchIndex(books: BookWithStats[]): SearchDoc[] {
  const authors = [...getAuthors(books)].sort(
    (a, b) => b.bookCount - a.bookCount
  );
  const publishers = getPublishers(books).filter(
    (publisher) => publisher.name !== UNKNOWN_PUBLISHER
  );

  return [
    ...books.map((book) => ({
      type: "book" as const,
      title: book.title,
      subtitle: book.author,
      href: `/books/${book.slug}`,
      text: bookSearchText(book),
      program: book.isProgramBook,
      video: Boolean(book.dojoVideoUrl),
    })),
    ...authors.map((author) => ({
      type: "author" as const,
      title: author.name,
      subtitle: `Author · ${author.bookCount} ${author.bookCount === 1 ? "book" : "books"}`,
      href: `/authors/${author.slug}`,
      text: `${author.name} author`,
    })),
    ...publishers.map((publisher) => ({
      type: "publisher" as const,
      title: publisher.name,
      subtitle: `Publisher · ${publisher.bookCount} ${publisher.bookCount === 1 ? "book" : "books"}`,
      href: `/publishers/${publisher.slug}`,
      text: `${publisher.name} publisher`,
    })),
  ];
}
