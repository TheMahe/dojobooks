import Link from "next/link";
import { BookCover } from "./BookCover";
import { parseList, type BookWithStats } from "@/lib/books";

export function ProgramBookCard({ book }: { book: BookWithStats }) {
  const ranges = parseList(book.programRatingRanges);
  const categories = parseList(book.programCategories);
  const notes = parseList(book.programNotes);
  const materialLabel =
    book.materialType === "chessable"
      ? "Chessable course"
      : book.materialType === "unknown"
        ? "Format to verify"
        : null;
  // Compact range display: single range, or a low → high span.
  const rangeLabel =
    ranges.length <= 1 ? ranges[0] : `${ranges[0]} → ${ranges[ranges.length - 1]}`;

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
          <span className="inline-flex items-center gap-1 rounded-md border border-accent bg-black/70 px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-wide text-accent shadow">
            ChessDojo Program
          </span>
          {book.dojoVideoUrl && (
            <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-wide text-black shadow">
              ▶ ChessDojo Review
            </span>
          )}
          {materialLabel && (
            <span className="inline-flex items-center rounded-md border border-white/20 bg-black/75 px-2 py-1 font-heading text-[10px] font-semibold uppercase tracking-wide text-white shadow">
              {materialLabel}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {rangeLabel && (
            <span className="rounded border border-accent/40 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-neutral-200">
              {rangeLabel}
            </span>
          )}
          {categories.map((c) => (
            <span
              key={c}
              className="rounded border border-line bg-surface-2 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-accent"
            >
              {c}
            </span>
          ))}
        </div>

        <h3 className="mt-3 font-heading text-lg font-semibold uppercase leading-tight tracking-wide text-white">
          {book.title}
        </h3>
        <p className="mt-1 text-sm text-neutral-400">{book.author}</p>

        {notes.length > 0 && (
          <p
            className="mt-2 line-clamp-2 text-xs text-neutral-500"
            title={notes.join(" · ")}
          >
            {notes[0]}
            {notes.length > 1 ? ` (+${notes.length - 1} more)` : ""}
          </p>
        )}

        <span className="mt-auto inline-flex items-center gap-1 pt-4 font-heading text-sm font-semibold uppercase tracking-wide text-accent">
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
