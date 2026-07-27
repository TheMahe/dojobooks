"use client";

import Image from "next/image";
import { useState } from "react";

const DEFAULT_SIZES =
  "(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw";

function CheckerMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <rect x="0" y="0" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="0" y="0" width="10" height="10" fill="currentColor" />
      <rect x="10" y="10" width="10" height="10" fill="currentColor" />
    </svg>
  );
}

function Placeholder({
  title,
  author,
  category,
}: {
  title: string;
  author: string;
  category: string;
}) {
  return (
    <div className="bg-board flex h-full w-full flex-col justify-between bg-gradient-to-br from-surface-2 to-background p-5">
      <div className="flex items-start justify-between">
        <CheckerMark className="h-6 w-6 text-accent" />
        <span className="font-heading text-[10px] uppercase tracking-[0.2em] text-neutral-500">
          DojoBooks
        </span>
      </div>
      <div>
        <p className="font-display text-xl uppercase leading-[1.05] text-white">
          {title}
        </p>
        <p className="mt-2 text-xs text-neutral-400">{author}</p>
      </div>
      <span className="font-heading text-[11px] uppercase tracking-widest text-accent">
        {category}
      </span>
    </div>
  );
}

export function BookCover({
  coverUrl,
  title,
  author,
  category,
  className = "",
  eager = false,
  sizes = DEFAULT_SIZES,
}: {
  coverUrl?: string | null;
  title: string;
  author: string;
  category: string;
  className?: string;
  // Above-the-fold covers (detail page, hero shelf) load eagerly.
  eager?: boolean;
  sizes?: string;
}) {
  const [errored, setErrored] = useState(false);
  const imageSrc = errored ? null : coverUrl;

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden bg-gradient-to-br from-surface-2 to-background ${className}`}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={`Cover of ${title}`}
          fill
          sizes={sizes}
          className="object-contain"
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          onError={() => setErrored(true)}
        />
      ) : (
        <Placeholder title={title} author={author} category={category} />
      )}
    </div>
  );
}
