import Link from "next/link";
import Image from "next/image";
import type { PublisherSummary } from "@/lib/publishers";
import { PUBLISHER_LOGOS, UNKNOWN_PUBLISHER } from "@/lib/publishers";

// Centered publisher card: logo mark (from the publisher's own site) or a
// monogram in a white circle, name, book count, and a View Books pill.
export function PublisherCard({ publisher }: { publisher: PublisherSummary }) {
  const isUnknown = publisher.name === UNKNOWN_PUBLISHER;
  const logo = PUBLISHER_LOGOS[publisher.slug];
  const displayName = isUnknown ? "Publisher not verified yet" : publisher.name;

  return (
    <Link
      href={`/publishers/${publisher.slug}`}
      className="group flex flex-col items-center rounded-xl border border-line bg-surface p-6 text-center transition-all duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)]"
    >
      <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white shadow-inner">
        {logo ? (
          <Image
            src={logo}
            alt={`${publisher.name} logo`}
            width={64}
            height={64}
            sizes="64px"
            className="h-16 w-16 object-contain"
          />
        ) : (
          <span
            aria-hidden="true"
            className="font-display text-4xl uppercase text-black"
          >
            {isUnknown ? "?" : publisher.name[0]}
          </span>
        )}
      </span>

      <h3 className="mt-4 font-heading text-base font-semibold uppercase leading-tight tracking-wide text-white group-hover:text-accent">
        {displayName}
      </h3>
      <p className="mt-1 font-heading text-sm font-semibold uppercase tracking-wide text-accent">
        {publisher.bookCount} {publisher.bookCount === 1 ? "book" : "books"}
      </p>
      <p className="mt-0.5 font-heading text-[11px] uppercase tracking-widest text-neutral-500">
        {publisher.programCount} program · {publisher.videoCount} dojo reviews
      </p>

      <span className="mt-4 rounded-full bg-surface-2 px-5 py-2 font-heading text-xs font-semibold uppercase tracking-wide text-neutral-200 transition-colors group-hover:bg-accent group-hover:text-black">
        View Books
      </span>
    </Link>
  );
}
