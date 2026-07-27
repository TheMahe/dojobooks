import type { Metadata } from "next";
import { getAllBooks } from "@/lib/books";
import { getAuthors, getTopAuthors } from "@/lib/authors";
import { AuthorCard } from "@/components/AuthorCard";
import { SearchBox } from "@/components/SearchBox";
import { CommunityCTA } from "@/components/CommunityCTA";
import { Pagination } from "@/components/Pagination";
import { firstParam, type SearchParam } from "@/lib/params";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export const metadata: Metadata = {
  title: "Book Authors — DojoBooks",
  description: "Browse ChessDojo book recommendations by author.",
};

type SearchParams = Promise<{ q?: SearchParam; page?: SearchParam }>;

export default async function AuthorsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const raw = await searchParams;
  const sp = { q: firstParam(raw.q), page: firstParam(raw.page) };
  const books = await getAllBooks();
  const authors = getAuthors(books);

  const q = sp.q?.trim().toLowerCase();
  const filtered = q
    ? authors.filter((a) => a.name.toLowerCase().includes(q))
    : authors;
  const topAuthors = getTopAuthors(books, 6);
  const topSlugs = new Set(topAuthors.map((author) => author.slug));
  const directoryAuthors = q
    ? filtered
    : filtered.filter((author) => !topSlugs.has(author.slug));
  const requestedPage = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const totalPages = Math.max(
    1,
    Math.ceil(directoryAuthors.length / PAGE_SIZE)
  );
  const currentPage = Math.min(requestedPage, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visibleAuthors = directoryAuthors.slice(
    pageStart,
    pageStart + PAGE_SIZE
  );

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <header className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-heading text-xs uppercase tracking-widest text-accent">
            The Authors
          </span>
          <h1 className="mt-4 font-display text-5xl uppercase tracking-tight text-white sm:text-6xl">
            Book Authors
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-neutral-300">
            Browse ChessDojo book recommendations by author.
          </p>
        </header>

        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <SearchBox
            key={sp.q ?? ""}
            q={sp.q}
            placeholder="Search authors by name…"
            label="Search authors"
          />
        </div>

        {!q && currentPage === 1 && (
          <section className="mt-10">
            <h2 className="font-display text-3xl uppercase tracking-tight text-white">
              Top Authors
            </h2>
            <p className="mt-1 text-neutral-400">
              The authors with the most books in the Dojo library.
            </p>
            <div className="stagger mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {topAuthors.map((author) => (
                <AuthorCard key={author.slug} author={author} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-10">
          <h2 className="font-display text-3xl uppercase tracking-tight text-white">
            {q ? "Matching Authors" : "Author Directory"}
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            {q
              ? directoryAuthors.length > 0
                ? `Showing ${pageStart + 1}–${Math.min(pageStart + PAGE_SIZE, directoryAuthors.length)} of ${directoryAuthors.length} ${directoryAuthors.length === 1 ? "author" : "authors"}.`
                : "0 authors."
              : `${authors.length} authors total; featured authors are listed above.`}
          </p>
          {visibleAuthors.length > 0 ? (
            <div className="stagger mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleAuthors.map((author) => (
                <AuthorCard key={author.slug} author={author} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center text-neutral-400">
              No authors match your search.
            </div>
          )}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            basePath="/authors"
            label="Author directory pages"
            params={{ q: sp.q }}
          />
        </section>
      </main>
      <CommunityCTA />
    </>
  );
}
