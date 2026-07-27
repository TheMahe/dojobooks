import type { Metadata } from "next";
import Link from "next/link";
import { getVideoBooks, matchesQuery } from "@/lib/books";
import { VideoBookCard } from "@/components/VideoBookCard";
import { VideoFilters } from "@/components/VideoFilters";
import { VideoThumb } from "@/components/VideoThumb";
import { CommunityCTA } from "@/components/CommunityCTA";
import { Pagination } from "@/components/Pagination";
import { CATEGORIES, STRENGTH_RANGES } from "@/lib/constants";
import { allowedParam, firstParam, type SearchParam } from "@/lib/params";
import {
  playlistExtraVideos,
  UNAVAILABLE_PLAYLIST_VIDEO_COUNT,
} from "@/lib/needsReviewVideos";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

export const metadata: Metadata = {
  title: "ChessDojo Book Reviews — DojoBooks",
  description: "Books with a ChessDojo video review attached.",
};

type SearchParams = Promise<{
  q?: SearchParam;
  category?: SearchParam;
  strength?: SearchParam;
  page?: SearchParam;
}>;

export default async function VideosPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const raw = await searchParams;
  const sp = {
    q: firstParam(raw.q),
    category: allowedParam(raw.category, CATEGORIES),
    strength: allowedParam(raw.strength, STRENGTH_RANGES),
    page: firstParam(raw.page),
  };
  const all = await getVideoBooks();

  let books = all;
  const q = sp.q?.trim();
  if (q) books = books.filter((b) => matchesQuery(b, q));
  if (sp.category) books = books.filter((b) => b.category === sp.category);
  if (sp.strength) books = books.filter((b) => b.strengthRange === sp.strength);
  books = [...books].sort((a, b) => a.title.localeCompare(b.title));
  const requestedPage = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const totalPages = Math.max(1, Math.ceil(books.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visibleBooks = books.slice(pageStart, pageStart + PAGE_SIZE);

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <header className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-heading text-xs uppercase tracking-widest text-accent">
            ▶ The Reviews
          </span>
          <h1 className="mt-4 font-display text-5xl uppercase tracking-tight text-white sm:text-6xl">
            ChessDojo Book Reviews
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-neutral-300">
            Books with a ChessDojo video review attached. Watch the Dojo break a
            book down before you commit your training time.
          </p>
        </header>

        <VideoFilters
          key={sp.q ?? ""}
          q={sp.q}
          category={sp.category}
          strength={sp.strength}
        />

        <p className="mt-6 text-sm text-neutral-400">
          {books.length > 0
            ? `Showing ${pageStart + 1}–${Math.min(pageStart + PAGE_SIZE, books.length)} of ${books.length}`
            : "0"}{" "}
          {books.length === 1 ? "review" : "reviews"}.
        </p>

        {books.length > 0 ? (
          <div className="stagger mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleBooks.map((book) => (
              <VideoBookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center text-neutral-400">
            No reviews match your filters.
          </div>
        )}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          basePath="/videos"
          label="Video review pages"
          params={{ q: sp.q, category: sp.category, strength: sp.strength }}
        />

        {/* The playlist videos that aren't a single-book review — roundups,
            method talks, interviews. Shown so the whole playlist is browsable. */}
        <section aria-labelledby="playlist-extras" className="mt-16">
          <h2
            id="playlist-extras"
            className="font-display text-3xl uppercase tracking-tight text-white"
          >
            More from the playlist
          </h2>
          <p className="mt-2 max-w-2xl text-neutral-400">
            Roundups, training talks, and interviews from the ChessDojo Book
            Reviews playlist that cover many books — or none — rather than one.
          </p>
          <div className="stagger mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {playlistExtraVideos.map((video) => (
              <div
                key={video.url}
                className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-accent/60"
              >
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch ${video.title} on YouTube`}
                >
                  <VideoThumb
                    src={video.thumbnailUrl}
                    title={video.title}
                    className="rounded-none"
                  />
                </a>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-heading text-sm font-semibold uppercase leading-snug tracking-wide text-white">
                    {video.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-neutral-400">{video.note}</p>
                  <div className="mt-4 flex flex-col gap-2">
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-accent/50 px-4 py-2 text-center font-heading text-xs font-semibold uppercase tracking-wide text-accent transition-colors hover:bg-accent hover:text-black"
                    >
                      ▶ Watch on YouTube
                    </a>
                    {video.relatedSlug && (
                      <Link
                        href={`/books/${video.relatedSlug}`}
                        className="rounded-lg border border-line px-4 py-2 text-center font-heading text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
                      >
                        {video.relatedTitle ?? "View Book"}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-neutral-500">
            {`${UNAVAILABLE_PLAYLIST_VIDEO_COUNT} further playlist entries are private or deleted on YouTube and can't be shown.`}
          </p>
        </section>
      </main>
      <CommunityCTA />
    </>
  );
}
