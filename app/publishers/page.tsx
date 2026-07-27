import Link from "next/link";
import type { Metadata } from "next";
import { getAllBooks } from "@/lib/books";
import {
  getPublishers,
  getTopPublishers,
  UNKNOWN_PUBLISHER,
  type PublisherSummary,
} from "@/lib/publishers";
import { PublisherCard } from "@/components/PublisherCard";
import { SearchBox } from "@/components/SearchBox";
import { firstParam, type SearchParam } from "@/lib/params";
import { CommunityCTA } from "@/components/CommunityCTA";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Publishers — DojoBooks",
  description:
    "Browse books by publisher and find the publishers that show up most often in the ChessDojo library.",
};

type SearchParams = Promise<{ q?: SearchParam }>;

// A–Z directory groups; anything not starting with a letter lands under "#".
function groupByLetter(publishers: PublisherSummary[]) {
  const groups = new Map<string, PublisherSummary[]>();
  for (const p of publishers) {
    const first = p.name[0]?.toUpperCase() ?? "#";
    const letter = /[A-Z]/.test(first) ? first : "#";
    groups.set(letter, [...(groups.get(letter) ?? []), p]);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export default async function PublishersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const raw = await searchParams;
  const sp = { q: firstParam(raw.q) };
  const books = await getAllBooks();
  const publishers = getPublishers(books);

  const q = sp.q?.trim().toLowerCase();
  const named = publishers.filter((p) => p.name !== UNKNOWN_PUBLISHER);
  const unknown = publishers.find((p) => p.name === UNKNOWN_PUBLISHER);
  const filtered = q
    ? named.filter((p) => p.name.toLowerCase().includes(q))
    : named;
  const groups = groupByLetter(filtered);
  const topPublishers = getTopPublishers(books, 8);

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <header className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-heading text-xs uppercase tracking-widest text-accent">
            The Publishers
          </span>
          <h1 className="mt-4 font-display text-5xl uppercase tracking-tight text-white sm:text-6xl">
            Book Publishers
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-neutral-300">
            Browse books by publisher and find the publishers that show up most
            often in the ChessDojo library.
          </p>
        </header>

        {!q && (
          <section>
            <h2 className="font-display text-3xl uppercase tracking-tight text-white">
              Top Publishers
            </h2>
            <p className="mt-1 text-neutral-400">
              The publishers with the most books in the Dojo library.
            </p>
            <div className="stagger mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {topPublishers.map((publisher) => (
                <PublisherCard key={publisher.slug} publisher={publisher} />
              ))}
            </div>
          </section>
        )}

        {/* A–Z directory */}
        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-3xl uppercase tracking-tight text-white">
              All Publishers
            </h2>
            <div className="w-full sm:w-80">
              <SearchBox
                key={sp.q ?? ""}
                q={sp.q}
                placeholder="Search publishers…"
                label="Search publishers"
              />
            </div>
          </div>

          {groups.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center text-neutral-400">
              No publishers match your search.
            </div>
          )}

          <div className="mt-4 space-y-10">
            {groups.map(([letter, items]) => (
              <div key={letter}>
                <h3 className="border-b border-line pb-3 font-display text-2xl uppercase text-accent">
                  {letter}
                </h3>
                <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                  {items.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/publishers/${p.slug}`}
                        className="group inline-flex items-baseline gap-1.5"
                      >
                        <span className="truncate font-heading text-sm font-semibold uppercase tracking-wide text-neutral-200 transition-colors group-hover:text-accent">
                          {p.name}
                        </span>
                        <span className="font-heading text-sm text-neutral-500">
                          ({p.bookCount})
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Unverified bucket, always last and clearly separate */}
          {!q && unknown && (
            <div className="mt-10 border-t border-line pt-6">
              <Link
                href={`/publishers/${unknown.slug}`}
                className="group inline-flex items-baseline gap-1.5"
              >
                <span className="font-heading text-sm font-semibold uppercase tracking-wide text-neutral-400 transition-colors group-hover:text-accent">
                  Publisher not verified yet
                </span>
                <span className="font-heading text-sm text-neutral-600">
                  ({unknown.bookCount})
                </span>
              </Link>
            </div>
          )}
        </section>
      </main>
      <CommunityCTA />
    </>
  );
}
