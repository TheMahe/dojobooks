import { slugify, type BookWithStats } from "./books";
import authorimagesJson from "@/prisma/authorimages.json";

// Author browsing is derived at render time from the books table — authors are
// not a database model. Co-authored books ("Axel Smith & Hans Tikkanen") credit
// each author individually, so a book can appear on two author shelves.

export type AuthorSummary = {
  name: string;
  slug: string;
  bookCount: number;
  programCount: number;
  videoCount: number;
  image: string | null;
  bio: string | null;
};

export function splitAuthors(author: string): string[] {
  return author
    .split(" & ")
    .map((a) => a.trim())
    .filter(Boolean);
}

// Author photos live locally under public/authors/, downloaded by
// scripts/fetch-author-images.ts ONLY from Wikipedia/Wikimedia Commons with a
// clearly free license (PD / CC0 / CC BY / CC BY-SA) — never hotlinked, never
// guessed. Authors without one render a deterministic illustrated avatar and are
// listed in docs/metadata-needed.md.
export type AuthorImageCredit = {
  file: string;
  license: string;
  artist: string;
  source: string;
};

const authorImageData = authorimagesJson as {
  images: Record<string, AuthorImageCredit>;
  rejected: Record<string, string>;
};

export const AUTHOR_IMAGE_CREDITS: Record<string, AuthorImageCredit> =
  authorImageData.images;

// Attempted but rejected (no article, no lead image, or unclear license) —
// surfaced in docs/metadata-needed.md so a human can source these properly.
export const AUTHOR_IMAGE_REJECTED: Record<string, string> =
  authorImageData.rejected;

export const AUTHOR_IMAGES: Record<string, string> = Object.fromEntries(
  Object.entries(authorImageData.images).map(([slug, credit]) => [
    slug,
    `/authors/${credit.file}`,
  ])
);

// Short, factual bios for well-known authors only. One or two sentences, no
// invented career details. Authors without a reliable bio simply have none.
export const AUTHOR_BIOS: Record<string, string> = {
  "jacob-aagaard": "Danish-born grandmaster and co-founder of Quality Chess. His Grandmaster Preparation series is a modern standard for serious training.",
  "mark-dvoretsky": "Widely regarded as one of the greatest chess trainers of all time. His Endgame Manual remains the reference work for advanced endgame study.",
  "jeremy-silman": "American International Master and teacher. How to Reassess Your Chess and his Complete Endgame Course shaped a generation of improving players.",
  "garry-kasparov": "The 13th World Champion and author of the monumental My Great Predecessors series.",
  "mikhail-tal": "The 8th World Champion — the 'Magician from Riga' — and one of the most loved attacking players and chess writers in history.",
  "vladimir-kramnik": "The 14th World Champion, who took the title from Kasparov in 2000.",
  "vasily-smyslov": "The 7th World Champion, renowned above all for his endgame artistry.",
  "bobby-fischer": "The 11th World Champion and arguably the most famous chess player of all time.",
  "yasser-seirawan": "Four-time US Champion and celebrated commentator. His Winning Chess series is a classic path from beginner to club player.",
  "irving-chernev": "Prolific American chess author. Logical Chess: Move by Move has taught generations of improvers their first annotated master games.",
  "murray-chandler": "New Zealand grandmaster whose 'chess for kids' books are among the most effective first tactics books ever written.",
  "susan-polgar": "Hungarian-American grandmaster, former Women's World Champion, and a leading chess educator.",
  "laszlo-polgar": "Hungarian educator and trainer of the Polgar sisters. His 5334-problem collection is one of the largest tactics volumes ever assembled.",
  "john-nunn": "English grandmaster and three-time world chess-solving champion, known for rigorous, honest analysis.",
  "jonathan-rowson": "Scottish grandmaster and three-time British Champion who writes about the psychology of practical chess.",
  "boris-gelfand": "Israeli elite grandmaster and 2012 World Championship challenger. His decision-making series is a window into top-level thinking.",
  "alexei-shirov": "Latvian-Spanish grandmaster famous for some of the most imaginative attacking chess of the modern era.",
  "sam-shankland": "American grandmaster and 2018 US Champion.",
  "aron-nimzowitsch": "Father of the hypermodern school. My System is one of the most influential chess books ever written.",
  "richard-reti": "Czechoslovak master and hypermodern pioneer. Modern Ideas in Chess captures the revolution in chess thinking of the 1920s.",
  "jesus-de-la-villa": "Spanish grandmaster. 100 Endgames You Must Know is the standard book on practical endgame theory.",
  "johan-hellsten": "Swedish grandmaster known for exercise-driven strategy manuals built for real training.",
  "axel-smith": "Swedish player and author of Pump Up Your Rating, and co-creator of the Woodpecker Method.",
  "peter-giannatos": "Founder of the Charlotte Chess Center. Everyone's First Chess Workbook distills his experience teaching new players.",
  "ben-johnson": "Host of the Perpetual Chess Podcast.",
  "mauricio-flores-rios": "Chilean grandmaster. Chess Structures is the modern reference on pawn-structure play.",
  "mikhail-shereshevsky": "Soviet-era trainer whose Endgame Strategy codified how to play technical positions.",
  "jesse-kraai": "American grandmaster and co-founder of ChessDojo.",
  "kostya-kavutskiy": "International Master and co-founder of ChessDojo.",
  "viktor-korchnoi": "Soviet-Swiss grandmaster and two-time World Championship challenger, famous for his fighting spirit deep into his career.",
  "willy-hendriks": "Dutch International Master and author known for challenging conventional ideas about chess improvement.",
};

export function getAuthors(books: BookWithStats[]): AuthorSummary[] {
  const map = new Map<string, AuthorSummary>();
  for (const book of books) {
    for (const name of splitAuthors(book.author)) {
      const slug = slugify(name);
      const entry = map.get(slug) ?? {
        name,
        slug,
        bookCount: 0,
        programCount: 0,
        videoCount: 0,
        image: AUTHOR_IMAGES[slug] ?? null,
        bio: AUTHOR_BIOS[slug] ?? null,
      };
      entry.bookCount += 1;
      if (book.isProgramBook) entry.programCount += 1;
      if (book.dojoVideoUrl) entry.videoCount += 1;
      map.set(slug, entry);
    }
  }
  // Library order: alphabetical by surname.
  return [...map.values()].sort((a, b) =>
    (a.name.split(" ").pop() ?? a.name).localeCompare(
      b.name.split(" ").pop() ?? b.name
    )
  );
}

export function getTopAuthors(
  books: BookWithStats[],
  count: number
): AuthorSummary[] {
  return [...getAuthors(books)]
    .sort(
      (a, b) =>
        b.bookCount - a.bookCount ||
        b.programCount - a.programCount ||
        b.videoCount - a.videoCount
    )
    .slice(0, count);
}

export function getAuthorBySlug(
  books: BookWithStats[],
  slug: string
): { author: AuthorSummary; books: BookWithStats[] } | null {
  const authorBooks = books.filter((b) =>
    splitAuthors(b.author).some((name) => slugify(name) === slug)
  );
  if (authorBooks.length === 0) return null;
  const summary = getAuthors(authorBooks).find((a) => a.slug === slug);
  if (!summary) return null;
  return { author: summary, books: authorBooks };
}
