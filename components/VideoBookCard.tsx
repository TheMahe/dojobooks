import Link from "next/link";
import { BookCover } from "./BookCover";
import { VideoThumb } from "./VideoThumb";
import { StarRating } from "./StarRating";
import type { BookWithStats } from "@/lib/books";

// Card for /videos: the ChessDojo review video front and center, with the book
// it covers underneath. Both CTAs are explicit — watch the review or open the
// book page.
export function VideoBookCard({ book }: { book: BookWithStats }) {
  if (!book.dojoVideoUrl) return null;
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)]">
      <a
        href={book.dojoVideoUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Watch the ChessDojo review of ${book.title}`}
      >
        <VideoThumb
          src={book.dojoVideoThumbnailUrl}
          title={book.title}
          className="rounded-none"
        />
      </a>

      <div className="flex flex-1 flex-col p-4">
        <p className="font-heading text-xs uppercase tracking-widest text-accent">
          ▶ ChessDojo Review
          {book.dojoVideoDuration ? ` · ${book.dojoVideoDuration}` : ""}
        </p>
        {book.dojoVideoTitle && (
          <p className="mt-1 line-clamp-2 text-sm text-neutral-300">
            {book.dojoVideoTitle}
          </p>
        )}

        <div className="mt-4 flex gap-4 border-t border-line pt-4">
          <Link href={`/books/${book.slug}`} className="w-20 shrink-0">
            <BookCover
              coverUrl={book.coverUrl}
              title={book.title}
              author={book.author}
              category={book.category}
              className="rounded-md border border-line"
              sizes="80px"
            />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded border border-line bg-surface-2 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-accent">
                {book.category}
              </span>
              <span className="rounded border border-accent/40 px-2 py-0.5 font-heading text-[11px] uppercase tracking-wide text-neutral-200">
                {book.strengthRange}
              </span>
            </div>
            <Link href={`/books/${book.slug}`}>
              <h3 className="mt-2 font-heading text-base font-semibold uppercase leading-tight tracking-wide text-white hover:text-accent">
                {book.title}
              </h3>
            </Link>
            <p className="mt-1 text-sm text-neutral-400">{book.author}</p>
            {book.reviewCount > 0 && (
              <div className="mt-2 flex items-center gap-2 text-sm">
                <StarRating rating={book.avgRating} className="text-sm" />
                <span className="text-neutral-500">
                  {book.avgRating.toFixed(1)} ({book.reviewCount})
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex gap-2 pt-1">
          <a
            href={book.dojoVideoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-lg bg-accent px-4 py-2.5 text-center font-heading text-xs font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
          >
            ▶ Watch Review
          </a>
          <Link
            href={`/books/${book.slug}`}
            className="flex-1 rounded-lg border border-line px-4 py-2.5 text-center font-heading text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
          >
            View Book
          </Link>
        </div>
      </div>
    </div>
  );
}
