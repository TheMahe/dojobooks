import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";

export function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: title }]} />
      <header className="mt-8 border-b border-line pb-8">
        <p className="font-heading text-sm uppercase tracking-[0.2em] text-accent">
          DojoBooks
        </p>
        <h1 className="mt-3 font-display text-4xl uppercase tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-neutral-300">{intro}</p>
        <p className="mt-3 text-sm text-neutral-500">Effective July 26, 2026</p>
      </header>
      <div className="legal-copy mt-8 space-y-8 text-neutral-300">{children}</div>
    </main>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="font-heading text-xl font-semibold uppercase tracking-wide text-white">
        {title}
      </h2>
      <div className="mt-3 space-y-3 leading-7">{children}</div>
    </section>
  );
}
