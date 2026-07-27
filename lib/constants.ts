export const CATEGORIES = [
  "Opening",
  "Middlegame",
  "Endgame",
  "Tactics",
  "Strategy",
  "Calculation",
  "Game Collection",
  "General",
] as const;

export type Category = (typeof CATEGORIES)[number];

// Ordered weakest → strongest. Order also powers "Beginner friendly" sorting.
export const STRENGTH_RANGES = [
  "Under 1000",
  "1000-1200",
  "1200-1500",
  "1500-1800",
  "1800-2000",
  "2000+",
] as const;

export type StrengthRange = (typeof STRENGTH_RANGES)[number];

// Difficulty filter buckets. Book `difficulty` values may be compound
// (e.g. "Beginner to Intermediate"), so filtering uses a substring match.
export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

export const SORT_OPTIONS = [
  { value: "rating", label: "Highest rated" },
  { value: "reviews", label: "Most reviewed" },
  { value: "beginner", label: "Beginner friendly" },
  { value: "title", label: "Title A-Z" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const DEFAULT_SORT: SortValue = "rating";

export const CHESSDOJO_URL = "https://www.chessdojo.club/";
export const DISCORD_URL = "https://discord.gg/rHqsp8HWx";

export function strengthOrder(range: string): number {
  const idx = STRENGTH_RANGES.indexOf(range as StrengthRange);
  return idx === -1 ? STRENGTH_RANGES.length : idx;
}
