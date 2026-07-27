// Static, curated study orders. Each path lists book slugs in the order to study
// them. Slugs must match slugify(title) from the dataset.

export type ReadingPath = {
  title: string;
  description: string;
  ratingRange: string;
  slugs: string[];
};

export const READING_PATHS: ReadingPath[] = [
  {
    title: "Start Here: Under 1200",
    description: "Build board vision and basic tactics before anything else.",
    ratingRange: "Under 1200",
    slugs: [
      "bobby-fischer-teaches-chess",
      "everyones-first-chess-workbook",
      "1001-chess-exercises-for-beginners",
      "logical-chess-move-by-move",
      "winning-chess-tactics",
    ],
  },
  {
    title: "Build Your Tactics",
    description: "A tactics ladder from named patterns to harder calculation.",
    ratingRange: "1000-1800",
    slugs: [
      "winning-chess-tactics",
      "100-tactical-patterns-you-must-know",
      "chess-tactics-from-scratch",
      "1001-chess-exercises-for-club-players",
      "the-woodpecker-method",
    ],
  },
  {
    title: "Endgame Foundation",
    description: "Learn the endings that actually decide your games.",
    ratingRange: "1200-2000+",
    slugs: [
      "silmans-complete-endgame-course",
      "100-endgames-you-must-know",
      "van-perlos-endgame-tactics",
      "dvoretskys-endgame-manual",
    ],
  },
  {
    title: "Calculation Training",
    description: "Train accurate calculation, from mixed reps to hard work.",
    ratingRange: "1200-2000+",
    slugs: [
      "practical-chess-exercises",
      "the-woodpecker-method",
      "perfect-your-chess",
      "grandmaster-preparation-calculation",
    ],
  },
  {
    title: "Positional Understanding",
    description: "Move from spotting plans to handling structures.",
    ratingRange: "1200-2000",
    slugs: [
      "simple-chess",
      "the-amateurs-mind",
      "how-to-reassess-your-chess",
      "my-system",
      "chess-structures-a-grandmaster-guide",
    ],
  },
  {
    title: "Game Collections",
    description: "Learn from annotated games, from clear to deep.",
    ratingRange: "1000-2000",
    slugs: [
      "logical-chess-move-by-move",
      "understanding-chess-move-by-move",
      "zurich-international-chess-tournament-1953",
      "my-60-memorable-games",
    ],
  },
];
