import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllBooks, matchesQuery } from "@/lib/books";
import { getAuthorBySlug, AUTHOR_IMAGE_CREDITS } from "@/lib/authors";
import { AuthorAvatar } from "@/components/AuthorAvatar";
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
  const result = getAuthorBySlug(await getAllBooks(), slug);
  if (!result) return { title: "Author not found — DojoBooks" };
  return {
    title: `${result.author.name} — Book Authors — DojoBooks`,
    description: `Chess books by ${result.author.name} in the ChessDojo library.`,
  };
}

export default async function AuthorPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const sp = { q: firstParam(raw.q) };
  const result = getAuthorBySlug(await getAllBooks(), slug);
  if (!result) notFound();
  const { author, books } = result;
  const imageCredit = AUTHOR_IMAGE_CREDITS[author.slug];

  const q = sp.q?.trim();
  const shown = q ? books.filter((b) => matchesQuery(b, q)) : books;

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/authors", label: "Authors" },
            { label: author.name },
          ]}
        />

        <header className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="shrink-0">
            <AuthorAvatar name={author.name} image={author.image} size={88} />
            {/* License attribution for CC-licensed portraits (required for CC BY / CC BY-SA) */}
            {imageCredit && (
              <a
                href={imageCredit.source}
                target="_blank"
                rel="noopener noreferrer"
                title={`Portrait by ${imageCredit.artist}; ${imageCredit.license}; cropped for display`}
                className="mt-2 block max-w-[11rem] text-center text-[11px] leading-snug text-neutral-400 underline decoration-neutral-600 underline-offset-2 transition-colors hover:text-white"
              >
                Photo: {imageCredit.artist} · {imageCredit.license} (cropped)
              </a>
            )}
          </div>
          <div>
            <h1 className="font-display text-4xl uppercase tracking-tight text-white sm:text-5xl">
              {author.name}
            </h1>
            {author.bio && (
              <p className="mt-2 max-w-2xl text-neutral-300">{author.bio}</p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded border border-line bg-surface-2 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-neutral-200">
                {author.bookCount} {author.bookCount === 1 ? "book" : "books"} in DojoBooks
              </span>
              {author.programCount > 0 && (
                <span className="rounded border border-accent bg-black/40 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-accent">
                  {author.programCount} in the Dojo program
                </span>
              )}
              {author.videoCount > 0 && (
                <span className="rounded bg-accent px-2 py-0.5 font-heading text-[11px] font-semibold uppercase tracking-wide text-black">
                  ▶ {author.videoCount} with a Dojo review
                </span>
              )}
            </div>
          </div>
        </header>

        {books.length > 3 && (
          <div className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <SearchBox
              key={sp.q ?? ""}
              q={sp.q}
              placeholder={`Search ${author.name}'s books…`}
              label={`Search books by ${author.name}`}
            />
          </div>
        )}

        <section className="mt-8">
          <h2 className="font-display text-3xl uppercase tracking-tight text-white">
            Books by {author.name}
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
