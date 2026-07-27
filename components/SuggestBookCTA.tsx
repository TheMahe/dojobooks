import { DISCORD_URL } from "@/lib/constants";

export function SuggestBookCTA() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
      <div>
        <h3 className="font-heading text-lg font-semibold uppercase tracking-wide text-white">
          Missing a book?
        </h3>
        <p className="mt-1 text-sm text-neutral-400">
          If there is a book you think belongs in DojoBooks, suggest it in the
          ChessDojo Discord.
        </p>
      </div>
      <a
        href={DISCORD_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex shrink-0 items-center justify-center rounded-lg bg-accent px-5 py-3 font-heading text-sm font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600 sm:mt-0"
      >
        Suggest in Discord
      </a>
    </div>
  );
}
