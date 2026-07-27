import { CHESSDOJO_URL, DISCORD_URL } from "@/lib/constants";

export function CommunityCTA() {
  return (
    <section className="bg-board border-t border-line">
      <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <h2 className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
          Join a community of people that love the game
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-neutral-300">
          DojoBooks is only one part of the ChessDojo training ecosystem. Join the
          Discord, talk with other improvers, share what you are studying, and get
          involved with the Dojo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-accent px-6 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
          >
            Join the Discord
          </a>
          <a
            href={CHESSDOJO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-line px-6 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:border-accent hover:text-accent"
          >
            Train at ChessDojo ↗
          </a>
        </div>
      </div>
    </section>
  );
}
