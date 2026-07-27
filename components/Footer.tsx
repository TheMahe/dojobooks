import Link from "next/link";
import { DojoLogo } from "./DojoLogo";
import { CHESSDOJO_URL, DISCORD_URL } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <DojoLogo className="h-9 w-auto" />
            <span className="font-display text-2xl uppercase tracking-wide text-white">
              Dojo<span className="text-accent">Books</span>
            </span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-neutral-400">
            A ChessDojo book library. Curated chess books by level, connected with
            ChessDojo reviews.
          </p>
        </div>

        <div>
          <h3 className="font-heading text-sm uppercase tracking-widest text-neutral-500">
            Information
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              { href: "/affiliate-disclosure", label: "Affiliate Disclosure" },
              { href: "/privacy", label: "Privacy Policy" },
              { href: "/terms", label: "Terms of Use" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-neutral-300 transition-colors hover:text-accent"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-sm uppercase tracking-widest text-neutral-500">
            Explore
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              { href: "/library", label: "Browse Books" },
              { href: "/program-books", label: "Program Books" },
              { href: "/authors", label: "Authors" },
              { href: "/publishers", label: "Publishers" },
              { href: "/videos", label: "ChessDojo Reviews" },
              { href: "/ratings", label: "Browse by Rating" },
              { href: "/faq", label: "FAQ" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-neutral-300 transition-colors hover:text-accent"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-sm uppercase tracking-widest text-neutral-500">
            Community
          </h3>
          <p className="mt-4 text-sm text-neutral-400">
            DojoBooks is part of the ChessDojo training ecosystem.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-accent px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
            >
              Join Discord
            </a>
            <a
              href={CHESSDOJO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-line px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
            >
              ChessDojo.club ↗
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-neutral-500 sm:px-6">
          <p>© {new Date().getFullYear()} DojoBooks — a ChessDojo book library.</p>
          <p>
            As an Amazon Associate I earn from qualifying purchases.{" "}
            <Link
              href="/affiliate-disclosure"
              className="text-neutral-300 underline decoration-neutral-600 underline-offset-2 hover:text-accent"
            >
              Learn more
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
