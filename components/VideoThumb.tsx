"use client";

import Image from "next/image";
import { useState } from "react";

export function VideoThumb({
  src,
  title,
  className = "",
  sizes = "(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) 50vw, 33vw",
}: {
  src?: string | null;
  title: string;
  className?: string;
  sizes?: string;
}) {
  const [errored, setErrored] = useState(false);
  const imageSrc = errored ? null : src;

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden rounded-lg bg-surface-2 ${className}`}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={`Thumbnail for ${title}`}
          fill
          sizes={sizes}
          className="object-cover"
          loading="lazy"
          onError={() => setErrored(true)}
        />
      ) : (
        <div className="bg-board flex h-full w-full items-center justify-center bg-gradient-to-br from-surface-2 to-background">
          <span className="font-heading text-sm uppercase tracking-widest text-neutral-500">
            ChessDojo Video
          </span>
        </div>
      )}
      {/* Play overlay */}
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/90 text-2xl text-black shadow-lg">
          ▶
        </span>
      </span>
    </div>
  );
}
