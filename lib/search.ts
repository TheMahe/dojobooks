// Pure search matching — NO prisma imports, safe for client components
// (the navbar search modal) and server code (lib/books.ts) alike.
//
// Behavior: case-insensitive, diacritic-insensitive, token-based partial
// matching ("silman endgame" needs every token to hit somewhere), plus light
// typo tolerance: tokens of 5+ chars also match whole words within one edit
// (insert/delete/substitute or one adjacent swap).

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9+\-\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Damerau-Levenshtein distance ≤ 1 check (single edit or adjacent swap).
function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  if (la === lb) {
    // one substitution, or one adjacent transposition
    let i = 0;
    while (i < la && a[i] === b[i]) i++;
    if (i === la) return true;
    if (a.slice(i + 1) === b.slice(i + 1)) return true; // substitution
    return (
      a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)
    );
  }
  // one insertion/deletion: ensure a is the shorter
  const [s, l] = la < lb ? [a, b] : [b, a];
  let i = 0;
  while (i < s.length && s[i] === l[i]) i++;
  return s.slice(i) === l.slice(i + 1);
}

function tokenMatches(token: string, haystack: string, words: string[]): boolean {
  if (haystack.includes(token)) return true;
  if (token.length >= 5) {
    return words.some(
      (w) => Math.abs(w.length - token.length) <= 1 && withinOneEdit(token, w)
    );
  }
  return false;
}

// Does `text` match the free-text `query`? Empty queries match everything.
export function matchesText(query: string, text: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  const haystack = normalize(text);
  const words = haystack.split(" ");
  return q.split(" ").every((t) => tokenMatches(t, haystack, words));
}

// Best-effort highlight range for the FIRST query token inside raw text
// (indexOf on the raw string, case-insensitive). Fuzzy-only matches return
// null and render unhighlighted — fine for a hint UI.
export function findMatchRange(
  text: string,
  query: string
): [number, number] | null {
  const token = normalize(query).split(" ")[0];
  if (!token) return null;
  const idx = text.toLowerCase().indexOf(token);
  return idx === -1 ? null : [idx, idx + token.length];
}
