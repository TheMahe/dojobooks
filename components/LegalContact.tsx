import { LEGAL_CONTACT_EMAIL } from "@/lib/site";

export function LegalContact() {
  if (!LEGAL_CONTACT_EMAIL) {
    return (
      <span>
        the site operator through the official ChessDojo community channels
      </span>
    );
  }

  return (
    <a
      href={`mailto:${LEGAL_CONTACT_EMAIL}`}
      className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
    >
      {LEGAL_CONTACT_EMAIL}
    </a>
  );
}
