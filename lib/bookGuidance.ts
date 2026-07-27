import { strengthOrder } from "./constants";
import type { BookWithStats } from "./books";

// Per-book study guidance, type tags, and Dojo badges. Derived from category and
// difficulty so every book has sensible advice, with curated per-book overrides
// for the books where the default isn't quite right.

export type Guidance = {
  bookTypes: string[];
  badges: string[];
  prerequisites: string[];
  studyMethod: string;
  useBoard: string;
  studyPace: string;
  repeatAdvice: string;
  commonMistake: string;
};

type GuidanceInput = {
  slug: string;
  category: string;
  difficulty: string;
  strengthRange: string;
};

function typesByCategory(category: string): string[] {
  switch (category) {
    case "Tactics":
      return ["Exercise book", "Pattern recognition"];
    case "Calculation":
      return ["Calculation training", "Workbook"];
    case "Endgame":
      return ["Endgame manual", "Reference book"];
    case "Strategy":
      return ["Strategy guide"];
    case "Middlegame":
      return ["Strategy guide", "Pattern recognition"];
    case "Opening":
      return ["Opening repertoire", "Reference book"];
    case "Game Collection":
      return ["Game collection", "Model games"];
    default:
      return ["Guide"];
  }
}

function studyMethodByCategory(category: string): string {
  switch (category) {
    case "Tactics":
      return "Treat every position as a training rep, not a page to read. Solve it fully, then check.";
    case "Calculation":
      return "Calculate each position to the end before you look at the answer.";
    case "Endgame":
      return "Learn the method, then set the key positions up again from memory a few days later.";
    case "Game Collection":
      return "Work through one game at a time and note the single idea it taught you.";
    case "Strategy":
      return "Decide on your own plan before reading the author's, then compare the two.";
    case "Middlegame":
      return "Pause at each diagram, form a plan, and only then read on.";
    case "Opening":
      return "Study the lines you actually play, learn the ideas behind them, and skip the rest for now.";
    default:
      return "Read actively and apply one idea at a time to your own games.";
  }
}

function boardUseByCategory(category: string): string {
  switch (category) {
    case "Tactics":
      return "Use a real board and calculate the whole line before reading the solution.";
    case "Calculation":
      return "Calculate in your head first — only use a board to check your line.";
    case "Endgame":
      return "Set the positions up on a board and play them out — don't just read them.";
    case "Game Collection":
      return "Play through the games on a board and try to guess the next move.";
    case "Strategy":
    case "Middlegame":
      return "A board helps; stop to plan before you read the author's notes.";
    case "Opening":
      return "Play through the lines on a board or engine so the moves stick.";
    default:
      return "A board isn't essential, but try the ideas out in your own games.";
  }
}

function paceByDifficulty(difficulty: string): string {
  if (difficulty.includes("Advanced")) {
    return "Best in focused 30-minute sessions — quality over quantity.";
  }
  if (difficulty.includes("Intermediate")) {
    return "Best in focused 20-30 minute sessions.";
  }
  return "Best in short 15-20 minute sessions.";
}

function repeatByCategory(category: string): string {
  switch (category) {
    case "Tactics":
    case "Calculation":
      return "Repeat the positions you miss after a few days until the pattern is automatic.";
    case "Endgame":
      return "Re-test the key positions from memory after about a week.";
    case "Game Collection":
      return "Revisit each game's turning point a few days later to check it stuck.";
    case "Opening":
      return "Refresh your lines before tournaments, not every day.";
    default:
      return "Come back to the chapters as the ideas show up in your own games.";
  }
}

function mistakeByCategory(category: string): string {
  switch (category) {
    case "Tactics":
    case "Calculation":
      return "Reading the solution before you've calculated the line yourself.";
    case "Endgame":
      return "Memorizing positions without playing them out to feel the technique.";
    case "Game Collection":
      return "Skimming the games like a story instead of pausing to predict the moves.";
    case "Strategy":
    case "Middlegame":
      return "Reading passively instead of forming your own plan first.";
    case "Opening":
      return "Memorizing moves without understanding the ideas behind them.";
    default:
      return "Treating it like casual reading instead of active training.";
  }
}

function prerequisitesFor(strengthRange: string, category: string): string[] {
  const base: Record<string, string[]> = {
    "Under 1000": ["How the pieces move and basic checkmates"],
    "1000-1200": ["Basic tactical motifs — forks, pins, and skewers"],
    "1200-1500": ["Solid basic tactics", "The ability to calculate 2-3 moves ahead"],
    "1500-1800": ["Reliable tactics", "Comfort calculating short forcing lines"],
    "1800-2000": [
      "Strong tactics",
      "Basic endgame technique",
      "Comfort reading annotated games",
    ],
    "2000+": ["Strong tactics and calculation", "Real endgame knowledge"],
  };
  const list = [...(base[strengthRange] ?? ["Basic tactics and opening principles"])];

  if (category === "Endgame" && strengthRange !== "Under 1000") {
    list.push("Basic king-and-pawn endings");
  } else if (category === "Opening") {
    list.push("Basic opening principles");
  } else if (category === "Game Collection") {
    list.push("Comfort playing through annotated games");
  } else if (
    (category === "Strategy" || category === "Middlegame") &&
    !strengthRange.startsWith("Under")
  ) {
    list.push("Basic positional concepts (good vs. bad pieces)");
  }
  return [...new Set(list)].slice(0, 4);
}

// Curated per-book overrides (badges, type tags, and any custom advice).
const OVERRIDES: Record<string, Partial<Guidance>> = {
  "bobby-fischer-teaches-chess": { badges: ["Start Here", "Best for Beginners"] },
  "everyones-first-chess-workbook": {
    badges: ["Start Here", "Best for Beginners"],
    bookTypes: ["Workbook", "Exercise book"],
  },
  "1001-chess-exercises-for-beginners": {
    badges: ["Best for Beginners", "Great for Review"],
  },
  "logical-chess-move-by-move": {
    badges: ["Start Here"],
    bookTypes: ["Model games", "Game collection"],
  },
  "winning-chess-tactics": { badges: ["Best for Beginners"] },
  "simple-chess": { badges: ["Start Here", "Best for Beginners"] },
  "the-amateurs-mind": { badges: ["Best for Beginners", "Practical Choice"] },
  "silmans-complete-endgame-course": {
    badges: ["Dojo Pick", "Practical Choice"],
    bookTypes: ["Endgame manual", "Workbook"],
  },
  "100-endgames-you-must-know": {
    badges: ["Dojo Pick", "Practical Choice", "Great for Review"],
  },
  "dvoretskys-endgame-manual": {
    badges: ["Hard But Worth It", "Not First Book", "Best With a Board"],
  },
  "the-woodpecker-method": {
    badges: ["Dojo Pick", "Best With a Board"],
    bookTypes: ["Workbook", "Calculation training", "Pattern recognition"],
    studyMethod:
      "Solve the whole set, then solve it again and again, faster each cycle.",
    repeatAdvice:
      "The method is repetition — re-solve the entire set in timed cycles.",
    commonMistake: "Doing the set once instead of repeating it in cycles.",
  },
  "100-tactical-patterns-you-must-know": {
    badges: ["Dojo Pick", "Great for Review"],
    bookTypes: ["Pattern recognition", "Exercise book"],
  },
  "chess-tactics-from-scratch": { badges: ["Dojo Pick"] },
  "1001-chess-exercises-for-club-players": { badges: ["Great for Review"] },
  "my-system": {
    badges: ["Hard But Worth It", "Not First Book"],
    bookTypes: ["Strategy guide", "Reference book"],
  },
  "how-to-reassess-your-chess": { badges: ["Dojo Pick"] },
  "chess-structures-a-grandmaster-guide": {
    badges: ["Best With a Board", "Not First Book"],
  },
  "grandmaster-preparation-calculation": {
    badges: ["Calculation Heavy", "Hard But Worth It", "Not First Book"],
  },
  "perfect-your-chess": { badges: ["Calculation Heavy", "Hard But Worth It"] },
  "van-perlos-endgame-tactics": { badges: ["Calculation Heavy", "Great for Review"] },
  "the-art-of-attack-in-chess": {
    badges: ["Best With a Board", "Hard But Worth It"],
  },
  "practical-chess-exercises": { badges: ["Practical Choice", "Great for Review"] },
  "the-complete-chess-swindler": { badges: ["Practical Choice"] },
  "zurich-international-chess-tournament-1953": {
    badges: ["Great for Review", "Not First Book"],
  },
  "my-60-memorable-games": { badges: ["Best With a Board"] },
  "understanding-chess-move-by-move": { badges: ["Great for Review"] },
  "technical-decision-making-in-chess": {
    badges: ["Hard But Worth It", "Not First Book"],
  },
  "modern-chess-openings": {
    bookTypes: ["Reference book", "Opening repertoire"],
    useBoard: "Use it as a reference — look up the lines you actually play.",
    commonMistake:
      "Trying to memorize it cover to cover instead of using it as a reference.",
    studyMethod:
      "Look up the openings you play, note the key ideas, and leave the rest.",
  },
};

export function getGuidance(book: GuidanceInput): Guidance {
  const base: Guidance = {
    bookTypes: typesByCategory(book.category),
    badges: [],
    prerequisites: prerequisitesFor(book.strengthRange, book.category),
    studyMethod: studyMethodByCategory(book.category),
    useBoard: boardUseByCategory(book.category),
    studyPace: paceByDifficulty(book.difficulty),
    repeatAdvice: repeatByCategory(book.category),
    commonMistake: mistakeByCategory(book.category),
  };
  return { ...base, ...(OVERRIDES[book.slug] ?? {}) };
}

export function getBadges(book: GuidanceInput): string[] {
  return OVERRIDES[book.slug]?.badges ?? [];
}

// 2-4 books to study after this one: same category and slightly higher rating
// preferred, ChessDojo-reviewed books nudged up.
export function getNextBooks(
  current: { slug: string; category: string; strengthRange: string },
  all: BookWithStats[]
): BookWithStats[] {
  const curRank = strengthOrder(current.strengthRange);
  return all
    .filter((b) => b.slug !== current.slug)
    .map((b) => {
      let score = 0;
      if (b.category === current.category) score += 100;
      const diff = strengthOrder(b.strengthRange) - curRank;
      if (diff > 0) score += 30 - Math.min(diff, 5) * 4;
      else if (diff === 0) score += 18;
      else score += 6;
      if (b.dojoVideoUrl) score += 8;
      score += b.avgRating;
      return { b, score };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, 4)
    .map((s) => s.b);
}
