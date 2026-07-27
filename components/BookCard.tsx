import Link from "next/link";
import { BookCover } from "./BookCover";
import { StarRating } from "./StarRating";
import { getBadges } from "@/lib/bookGuidance";
import type { BookWithStats } from "@/lib/books";

export function BookCard({ book }: { book: BookWithStats }) {
  const badges = getBadges(book).slice(0, 2);
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)]">
      <Link href={`/books/${book.slug}`} className="flex flex-1 flex-col">
        <div className="relative">
          <BookCover
            coverUrl={book.coverUrl}
            title={book.title}
            author={book.author}
            category={book.category}
          />
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {book.dojoVideoUrl && (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-wide text-black shadow">
                ▶ Dojo Video
              </span>
            )}
            {book.isProgramBook && (
              <span className="inline-flex items-center gap-1 rounded-md border border-accent bg-black/70 px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-wide text-accent shadow">
                Dojo Program
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          {badges.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {badges.map((b) => (
                <span
                  key={b}
                  className="rounded bg-accent px-2 py-0.5 font-heading text-[10px] font-semibold uppercase tracking-wide text-black"
                >
                  {b}
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-line bg-surface-2 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-accent">
              {book.category}
            </span>
            <span className="rounded border border-accent/40 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-neutral-200">
              {book.strengthRange}
            </span>
            <span className="rounded border border-line px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-neutral-400">
              {book.difficulty}
            </span>
          </div>

          <h3 className="mt-3 font-heading text-lg font-semibold uppercase leading-tight tracking-wide text-white">
            {book.title}
          </h3>
          <p className="mt-1 text-sm text-neutral-400">{book.author}</p>

          <div className="mt-3 flex items-center gap-2 text-sm">
            {book.reviewCount > 0 ? (
              <>
                <StarRating rating={book.avgRating} className="text-sm" />
                <span className="font-semibold text-white">
                  {book.avgRating.toFixed(1)}
                </span>
                <span className="text-neutral-500">
                  ({book.reviewCount} {book.reviewCount === 1 ? "review" : "reviews"})
                </span>
              </>
            ) : (
              <span className="text-neutral-500">Not yet rated</span>
            )}
          </div>

          <span className="mt-4 inline-flex items-center gap-1 font-heading text-sm font-semibold uppercase tracking-wide text-accent">
            View Book
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </div>
      </Link>

      {/* Secondary CTA: only a real affiliate link earns an Amazon button. */}
      {book.affiliateUrl && (
        <a
          href={book.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer sponsored nofollow"
          className="flex items-center justify-center gap-1.5 border-t border-line px-4 py-2 font-heading text-[11px] font-semibold uppercase tracking-wide text-neutral-400 transition-colors hover:bg-surface-2 hover:text-accent"
        >
          Amazon affiliate link ↗
        </a>
      )}
    </div>
  );
}
