import Link from "next/link";
import { AuthorAvatar } from "./AuthorAvatar";
import type { AuthorSummary } from "@/lib/authors";

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <p className="font-display text-2xl text-white">{value}</p>
      <p className="font-heading text-[11px] uppercase tracking-widest text-neutral-500">
        {label}
      </p>
    </div>
  );
}

export function AuthorCard({ author }: { author: AuthorSummary }) {
  return (
    <Link
      href={`/authors/${author.slug}`}
      className="group flex flex-col rounded-xl border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)]"
    >
      <div className="flex items-center gap-4">
        <AuthorAvatar name={author.name} image={author.image} size={56} />
        <h3 className="font-heading text-lg font-semibold uppercase leading-tight tracking-wide text-white group-hover:text-accent">
          {author.name}
        </h3>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
        <Stat value={author.bookCount} label={author.bookCount === 1 ? "Book" : "Books"} />
        <Stat value={author.programCount} label="Program" />
        <Stat value={author.videoCount} label="Dojo Reviews" />
      </div>

      <span className="mt-4 inline-flex items-center gap-1 font-heading text-sm font-semibold uppercase tracking-wide text-accent">
        View Books
        <span className="transition-transform group-hover:translate-x-1">→</span>
      </span>
    </Link>
  );
}
