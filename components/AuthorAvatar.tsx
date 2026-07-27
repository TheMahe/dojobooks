import Image from "next/image";

const AVATAR_ACCENTS = [
  "#f5820d",
  "#d96f06",
  "#f59e0b",
  "#c65d08",
  "#fb923c",
  "#b45309",
] as const;

// A small number of source photos contain more than one person. Keep the
// verified author inside the circular crop instead of defaulting to center.
const PHOTO_FRAMING: Record<
  string,
  { objectPosition: string; scale?: number }
> = {
  "/authors/valeri-beim.jpg": { objectPosition: "70% center", scale: 2 },
  "/authors/peter-giannatos.jpg": { objectPosition: "72% center", scale: 1.9 },
};

function nameSeed(name: string): number {
  return [...name].reduce(
    (seed, character) => (seed * 31 + character.charCodeAt(0)) >>> 0,
    7
  );
}

// Use a verified, licensed portrait when one exists. Every remaining author
// gets a deterministic illustrated DojoBooks avatar: visibly a branded avatar,
// never a fabricated photograph of a real person.
export function AuthorAvatar({
  name,
  image,
  size = 56,
}: {
  name: string;
  image?: string | null;
  size?: number;
}) {
  const dimension = { width: size, height: size };
  if (image) {
    const framing = PHOTO_FRAMING[image];
    return (
      <span
        className="relative block shrink-0 overflow-hidden rounded-full border border-line"
        style={dimension}
      >
        <Image
          src={image}
          alt={`Portrait of ${name}`}
          fill
          sizes={`${size}px`}
          className="object-cover"
          style={{
            objectPosition: framing?.objectPosition ?? "center",
            transform: framing?.scale ? `scale(${framing.scale})` : undefined,
          }}
        />
      </span>
    );
  }
  const nameParts = name
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/\s+/)
    .filter(Boolean);
  const initials =
    nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase()
      : (nameParts[0]?.slice(0, 2).toUpperCase() ?? "?");

  const seed = nameSeed(name);
  const accent = AVATAR_ACCENTS[seed % AVATAR_ACCENTS.length];
  const angle = 118 + (seed % 55);

  return (
    <div
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-accent/50 font-heading font-semibold text-white shadow-inner"
      style={{
        ...dimension,
        fontSize: size * 0.31,
        background: `linear-gradient(${angle}deg, #0a0a0b 0 43%, ${accent} 43% 57%, #1b1b1e 57% 100%)`,
      }}
      role="img"
      aria-label={`Illustrated profile avatar for ${name}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full opacity-20"
        aria-hidden="true"
      >
        <g fill="currentColor">
          <rect x="0" y="0" width="20" height="20" />
          <rect x="40" y="0" width="20" height="20" />
          <rect x="80" y="0" width="20" height="20" />
          <rect x="20" y="20" width="20" height="20" />
          <rect x="60" y="20" width="20" height="20" />
          <rect x="0" y="40" width="20" height="20" />
          <rect x="80" y="40" width="20" height="20" />
          <rect x="20" y="60" width="20" height="20" />
          <rect x="60" y="60" width="20" height="20" />
          <rect x="0" y="80" width="20" height="20" />
          <rect x="40" y="80" width="20" height="20" />
          <rect x="80" y="80" width="20" height="20" />
        </g>
      </svg>
      <span className="relative flex h-[62%] w-[62%] items-center justify-center rounded-full border border-white/20 bg-black/65 shadow-lg">
        {initials || "?"}
      </span>
    </div>
  );
}
