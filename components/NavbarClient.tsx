"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { DojoLogo } from "./DojoLogo";
import { Avatar } from "./Avatar";
import { DiscordButton } from "./DiscordButton";
import { SearchModal } from "./SearchModal";
import { signOutAction } from "@/app/auth-actions";
import { CHESSDOJO_URL } from "@/lib/constants";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/library", label: "Browse Books" },
  { href: "/program-books", label: "Program Books" },
  { href: "/authors", label: "Authors" },
  { href: "/publishers", label: "Publishers" },
  { href: "/videos", label: "Videos" },
  { href: "/faq", label: "FAQ" },
];

type NavUser = { name?: string | null; image?: string | null } | null;

export function NavbarClient({
  user,
}: {
  user: NavUser;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // compact = tighter label for the desktop bar; full label in the mobile menu.
  const authUI = (compact: boolean) =>
    user ? (
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-2">
          <Avatar name={user.name} image={user.image} size={32} />
          <span className="max-w-[10rem] truncate font-heading text-sm uppercase tracking-wide text-white">
            {user.name ?? "Dojo member"}
          </span>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="rounded-md border border-line px-3 py-2 font-heading text-xs uppercase tracking-wide text-neutral-300 transition-colors hover:border-accent hover:text-accent"
          >
            Sign out
          </button>
        </form>
      </div>
    ) : (
      <DiscordButton
        redirectTo={pathname}
        label={compact ? "Sign in" : "Sign in with Discord"}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
      />
    );

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <DojoLogo className="h-9 w-auto" />
          <span className="font-display text-2xl uppercase tracking-wide text-white">
            Dojo<span className="text-accent">Books</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Desktop nav */}
          <div className="hidden items-center gap-0.5 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href.replace(/#.*$/, "")) &&
                    link.href !== "/";
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative px-1.5 py-2 font-heading text-sm uppercase tracking-wide transition-colors after:absolute after:inset-x-1.5 after:bottom-0.5 after:h-px after:origin-left after:bg-accent after:transition-transform after:duration-200 ${
                    active
                      ? "text-accent after:scale-x-100"
                      : "text-neutral-300 after:scale-x-0 hover:text-white hover:after:scale-x-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <a
              href={CHESSDOJO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-2 font-heading text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
            >
              ChessDojo.club ↗
            </a>
            <div className="ml-1 mr-1">{authUI(true)}</div>
          </div>

          <SearchModal />

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-line text-white lg:hidden"
          >
            <span className="text-xl leading-none">{open ? "✕" : "≡"}</span>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-line bg-background px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className="rounded-md px-3 py-2 font-heading text-base uppercase tracking-wide text-neutral-200 hover:bg-surface hover:text-white"
                >
                  {link.label}
                </Link>
              );
            })}
            <a
              href={CHESSDOJO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 font-heading text-base uppercase tracking-wide text-neutral-200 hover:bg-surface hover:text-white"
            >
              ChessDojo.club ↗
            </a>
            <div className="mt-2 border-t border-line pt-3">{authUI(false)}</div>
          </div>
        </div>
      )}
    </header>
  );
}
