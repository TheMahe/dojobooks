import { DiscordButton } from "./DiscordButton";

export function SignInPanel({ redirectTo }: { redirectTo: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <h3 className="font-heading text-lg font-semibold uppercase tracking-wide text-white">
        Leave a review
      </h3>
      <p className="mt-2 text-sm text-neutral-400">
        Sign in with Discord to leave a review. Each review stays tied to one
        Discord account and can be updated later.
      </p>
      <div className="mt-4">
        <DiscordButton redirectTo={redirectTo} label="Sign in with Discord" />
      </div>
    </div>
  );
}
