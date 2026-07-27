// Official ChessDojo training program book list — source of truth.
// Keyed by book slug. Each entry: the program rating ranges the book is assigned
// in, the program category within that range, and any special note.
// Do not guess assignments — this file mirrors the official list exactly.

export type ProgramEntry = {
  range: string;
  category: "Main Recommendations" | "Tactics" | "Endgames";
  note?: string;
};

const m = (range: string, note?: string): ProgramEntry => ({
  range,
  category: "Main Recommendations",
  ...(note ? { note } : {}),
});
const t = (range: string, note?: string): ProgramEntry => ({
  range,
  category: "Tactics",
  ...(note ? { note } : {}),
});
const e = (range: string, note?: string): ProgramEntry => ({
  range,
  category: "Endgames",
  ...(note ? { note } : {}),
});

export const PROGRAM_RANGES = [
  "0-300", "300-400", "400-500", "500-600", "600-700", "700-800", "800-900",
  "900-1000", "1000-1100", "1100-1200", "1200-1300", "1300-1400", "1400-1500",
  "1500-1600", "1600-1700", "1700-1800", "1800-1900", "1900-2000", "2000-2100",
  "2100-2200", "2200-2300", "2300-2400", "2400+",
] as const;

export const programAssignments: Record<string, ProgramEntry[]> = {
  "everyones-first-chess-workbook": [
    m("0-300", "Part 1"),
    m("300-400", "Through Exercise 218 (end of Skewer chapter)"),
    m("400-500", "Through Exercise 323 (end of Decoy chapter)"),
    m("500-600", "Parts 1-2"),
    m("600-700"),
  ],
  "chess-5334-problems-combinations-games": [
    m("0-300"), m("300-400"), m("400-500"), m("500-600"), m("600-700"),
    m("700-800"), m("800-900"), m("900-1000"),
    t("1000-1100"), t("1100-1200"), t("1200-1300"), t("1300-1400"),
    t("1400-1500"), t("1500-1600"), t("1600-1700"), t("1700-1800"),
    t("1800-1900"), t("1900-2000"), t("2000-2100"), t("2100-2200"),
    t("2200-2300"), t("2300-2400"), t("2400+"),
  ],
  "chess-tactics-for-kids": [m("700-800")],
  "how-to-beat-your-dad-at-chess": [m("800-900")],
  "its-about-time": [m("800-900")],
  "learn-chess-the-right-way-book-3": [m("900-1000")],
  "first-book-of-morphy": [m("900-1000")],
  "logical-chess-move-by-move": [m("1000-1100")],
  "mastering-time-in-chess": [m("1000-1100"), m("1100-1200"), m("1200-1300")],
  "winning-chess-tactics": [t("1000-1100")],
  "silmans-complete-endgame-course": [
    e("1000-1100", "Parts 1-2"),
    e("1100-1200", "Parts 1-3"),
    e("1200-1300", "Parts 1-3, Part 4 through pg. 120"),
    e("1300-1400", "Parts 1-4"),
    e("1400-1500", "Parts 3-4"),
    e("1500-1600", "Parts 3-4"),
    e("1600-1700", "Parts 4, 5, and 9"),
    e("1700-1800", "Parts 5, 6, and 9"),
    e("1800-1900", "Parts 6 and 9"),
    e("1900-2000", "Parts 6 and 9"),
  ],
  "the-most-instructive-games-of-chess-ever-played": [m("1100-1200")],
  "1001-chess-exercises-for-beginners": [t("1100-1200")],
  "modern-ideas-in-chess": [m("1200-1300")],
  "visualize-1": [t("1200-1300", "On Chessable")],
  "winning-chess-strategies": [m("1300-1400")],
  "common-chess-patterns": [t("1300-1400")],
  "capablancas-best-endings": [e("1400-1500"), e("1500-1600"), e("1600-1700")],
  "simple-chess": [m("1400-1500"), m("1500-1600")],
  "1001-chess-exercises-for-club-players": [t("1400-1500"), t("1800-1900")],
  "how-to-reassess-your-chess": [m("1500-1600"), m("1600-1700")],
  "chess-tactics-from-scratch": [
    t("1500-1600", "Skip 5-star problems"),
    t("1800-1900", "5-star problems"),
  ],
  "the-art-of-attack-in-chess": [m("1600-1700"), m("1700-1800")],
  "checkmate-patterns-manual": [t("1600-1700")],
  "the-quality-chess-puzzle-book": [t("1600-1700")],
  "evaluate-like-a-grandmaster": [m("1700-1800"), m("1800-1900")],
  "techniques-of-positional-play": [m("1700-1800"), m("1800-1900"), m("1900-2000")],
  "endgame-studies-101": [t("1700-1800")],
  "forcing-chess-moves": [t("1700-1800")],
  "endgame-strategy": [
    e("1700-1800", "Original version preferred"),
    e("1800-1900", "Original version preferred"),
    e("2000-2100"),
  ],
  "new-york-1924": [m("1800-1900"), m("1900-2000"), m("2000-2100")],
  "think-like-a-super-gm": [
    t("1800-1900"), t("1900-2000"), t("2000-2100"), t("2100-2200"),
    t("2200-2300"), t("2300-2400"), t("2400+"),
  ],
  "tal-botvinnik-1960": [
    m("1900-2000"), m("2000-2100"), m("2100-2200"), m("2200-2300"),
  ],
  "the-seven-deadly-chess-sins": [
    m("1900-2000"), m("2000-2100"), m("2100-2200"), m("2200-2300"), m("2300-2400"),
  ],
  "how-to-calculate-chess-tactics": [t("1900-2000")],
  "chess-tactics-for-advanced-players": [t("1900-2000")],
  "endgame-virtuoso": [e("1900-2000"), e("2000-2100"), e("2100-2200")],
  "my-60-memorable-games": [
    m("2000-2100"), m("2100-2200"), m("2200-2300"), m("2300-2400"), m("2400+"),
  ],
  "strategic-chess-exercises": [m("2000-2100"), m("2100-2200")],
  "the-life-and-games-of-mikhail-tal": [
    m("2000-2100"), m("2100-2200"), m("2200-2300"),
  ],
  "secrets-of-grandmaster-chess": [
    m("2000-2100"), m("2100-2200"), m("2200-2300"),
  ],
  "mastering-chess-strategy": [m("2000-2100"), m("2100-2200"), m("2200-2300")],
  "the-woodpecker-method": [t("2000-2100")],
  "excelling-at-combinational-play": [t("2000-2100")],
  "chess-calculation-training": [t("2000-2100")],
  "100-endgames-you-must-know": [e("2000-2100"), e("2100-2200"), e("2200-2300")],
  "mastering-endgame-strategy": [e("2000-2100"), e("2100-2200")],
  "chess-structures-a-grandmaster-guide": [m("2100-2200"), m("2200-2300")],
  "excelling-at-combinational-play-2": [t("2100-2200")],
  "cognitive-chess": [t("2100-2200")],
  "tactical-play": [t("2100-2200"), t("2200-2300"), t("2300-2400"), t("2400+")],
  "perfect-your-chess": [
    t("2100-2200"), t("2200-2300"), t("2300-2400"), t("2400+"),
  ],
  "the-test-of-time": [m("2200-2300"), m("2300-2400"), m("2400+")],
  "grandmaster-preparation-calculation": [
    t("2200-2300"), t("2300-2400"), t("2400+"),
  ],
  "turbo-charge-your-tactics-1": [t("2200-2300"), t("2300-2400"), t("2400+")],
  "calculation": [t("2200-2300")],
  "the-best-move": [t("2200-2300"), t("2300-2400"), t("2400+")],
  "rook-endings": [e("2200-2300"), e("2300-2400"), e("2400+")],
  "van-perlos-endgame-tactics": [e("2200-2300"), e("2300-2400"), e("2400+")],
  "practical-rook-endings": [e("2200-2300"), e("2300-2400"), e("2400+")],
  "dvoretskys-endgame-manual": [e("2200-2300"), e("2300-2400"), e("2400+")],
  "imagination-in-chess": [t("2300-2400")],
  "recognizing-your-opponents-resources": [t("2300-2400")],
  "fire-on-board": [m("2300-2400"), m("2400+")],
  "kramnik-my-life-games": [m("2300-2400"), m("2400+")],
  "positional-decision-making-in-chess": [m("2300-2400"), m("2400+")],
  "alekhines-best-games": [m("2300-2400"), m("2400+")],
  "my-great-predecessors": [m("2400+")],
  "advanced-chess-tactics": [t("2400+")],
};
