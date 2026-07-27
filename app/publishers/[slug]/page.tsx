import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllBooks, matchesQuery } from "@/lib/books";
import { getPublisherBySlug, UNKNOWN_PUBLISHER } from "@/lib/publishers";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BookCard } from "@/components/BookCard";
import { SearchBox } from "@/components/SearchBox";
import { CommunityCTA } from "@/components/CommunityCTA";
import { firstParam, type SearchParam } from "@/lib/params";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ q?: SearchParam }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = getPublisherBySlug(await getAllBooks(), slug);
  if (!result) return { title: "Publisher not found — DojoBooks" };
  return {
    title: `${result.publisher.name} — Book Publishers — DojoBooks`,
    description: `Chess books published by ${result.publisher.name} in the ChessDojo library.`,
  };
}

export default async function PublisherPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const sp = { q: firstParam(raw.q) };
  const result = getPublisherBySlug(await getAllBooks(), slug);
  if (!result) notFound();
  const { publisher, books } = result;
  const isUnknown = publisher.name === UNKNOWN_PUBLISHER;

  const q = sp.q?.trim();
  const shown = q ? books.filter((b) => matchesQuery(b, q)) : books;

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/publishers", label: "Publishers" },
            { label: isUnknown ? "Not verified yet" : publisher.name },
          ]}
        />

        <header className="mt-6">
          <h1 className="font-display text-4xl uppercase tracking-tight text-white sm:text-5xl">
            {isUnknown ? "Publisher Not Verified Yet" : publisher.name}
          </h1>
          {isUnknown && (
            <p className="mt-2 max-w-2xl text-neutral-300">
              Books we haven&apos;t confirmed a publisher for yet. The books
              themselves are fully browsable.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded border border-line bg-surface-2 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-neutral-200">
              {publisher.bookCount} {publisher.bookCount === 1 ? "book" : "books"} in DojoBooks
            </span>
            {publisher.programCount > 0 && (
              <span className="rounded border border-accent bg-black/40 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-accent">
                {publisher.programCount} in the Dojo program
              </span>
            )}
            {publisher.videoCount > 0 && (
              <span className="rounded bg-accent px-2 py-0.5 font-heading text-[11px] font-semibold uppercase tracking-wide text-black">
                ▶ {publisher.videoCount} with a Dojo review
              </span>
            )}
          </div>
        </header>

        {books.length > 3 && (
          <div className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <SearchBox
              key={sp.q ?? ""}
              q={sp.q}
              placeholder="Search these books…"
              label={`Search books from ${publisher.name}`}
            />
          </div>
        )}

        <section className="mt-8">
          <h2 className="font-display text-3xl uppercase tracking-tight text-white">
            {isUnknown ? "The Books" : `Books From ${publisher.name}`}
          </h2>
          {shown.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {shown.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center text-neutral-400">
              No books match your search.
            </div>
          )}
        </section>
      </main>
      <CommunityCTA />
    </>
  );
}
