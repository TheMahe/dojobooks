import type { Metadata } from "next";
import { CommunityCTA } from "@/components/CommunityCTA";
import { SuggestBookCTA } from "@/components/SuggestBookCTA";

export const metadata: Metadata = {
  title: "DojoBooks FAQ — Using the ChessDojo book library",
  description:
    "How to use the DojoBooks library, find the right chess books for your level, and connect your study with the ChessDojo training program.",
};

type QA = { q: string; a: string };
type Section = { title: string; items: QA[] };

const SECTIONS: Section[] = [
  {
    title: "About DojoBooks",
    items: [
      {
        q: "What is DojoBooks?",
        a: "DojoBooks is a ChessDojo book library built to help players find the right chess books for their level, training goals, and weak spots. Books are organized by rating range, topic, difficulty, and ChessDojo review availability.",
      },
      {
        q: "Is DojoBooks part of ChessDojo?",
        a: "Yes. DojoBooks is designed as a ChessDojo book library. The goal is to connect serious chess study with the ChessDojo training system, videos, and community.",
      },
      {
        q: "Is DojoBooks a bookstore?",
        a: "No. DojoBooks does not sell books directly. When a link is available, book pages point to the book on Amazon so you can buy it there.",
      },
    ],
  },
  {
    title: "Finding books",
    items: [
      {
        q: "How are books organized?",
        a: "Books are organized by training area, rating range, difficulty, topic, and whether there is a ChessDojo review video available.",
      },
      {
        q: "What rating ranges do you use?",
        a: "Rating ranges are meant as training guidance, not strict rules. They help players avoid books that are too easy, too advanced, or not relevant to their current stage.",
      },
      {
        q: "Are the rating ranges FIDE, Chess.com, or Lichess?",
        a: "They are general guidance. For stronger players, they usually map closer to classical/FIDE strength. For newer players, they are closer to online rapid/classical strength. The point is to help you choose better study material, not to create a perfect rating conversion.",
      },
      {
        q: "How do I know which book to read next?",
        a: "Start with your weakest training area. If you are missing tactics, pick a tactics book. If you keep losing technical positions, pick an endgame book. If your games lack plans, look at strategy and middlegame books. DojoBooks should help you pick based on what actually moves your chess forward.",
      },
    ],
  },
  {
    title: "ChessDojo reviews",
    items: [
      {
        q: "What does “ChessDojo Review” mean?",
        a: "It means there is a ChessDojo video connected to the book. Watch the video before committing serious study time to the book.",
      },
      {
        q: "Are all books reviewed by ChessDojo?",
        a: "No. Some books have ChessDojo reviews, others do not yet. The library should clearly show when a ChessDojo review is available.",
      },
      {
        q: "Can I suggest a book for review?",
        a: "For now, suggestions can be made through the ChessDojo Discord. A future version may include a cleaner suggestion flow.",
      },
    ],
  },
  {
    title: "Community reviews",
    items: [
      {
        q: "Can users leave reviews?",
        a: "Yes. Logged-in users can leave a 1–5 star rating and a written review for books they have read or studied. Each account can update its review later.",
      },
      {
        q: "Why do I need to sign in to leave a review?",
        a: "Discord sign-in ties each review to one account, limits duplicate submissions, and lets you edit your own review later.",
      },
      {
        q: "Can I add a new book myself?",
        a: "No. DojoBooks is a curated library. Books are added internally so the library stays organized and useful.",
      },
    ],
  },
  {
    title: "Reading and training",
    items: [
      {
        q: "Should I read chess books cover to cover?",
        a: "Sometimes, but not always. Puzzle books, calculation books, endgame books, and strategy books often need different study methods. Each book page should give practical advice on how to study that book.",
      },
      {
        q: "What do the difficulty labels mean?",
        a: "Difficulty describes how demanding the material and analysis are. Pair it with the rating range and the book page's prerequisites before choosing what to study next.",
      },
      {
        q: "Where can I find study advice?",
        a: "Each book page includes prerequisites, a suggested study method, pacing advice, common mistakes, and recommendations for what to study next.",
      },
      {
        q: "How does this connect with ChessDojo training?",
        a: "ChessDojo is built around structured improvement. DojoBooks helps players choose books that support that training instead of randomly collecting books that never get studied.",
      },
    ],
  },
  {
    title: "Support",
    items: [
      {
        q: "I found a bug. What should I do?",
        a: "Report it in the ChessDojo Discord.",
      },
      {
        q: "I have feedback. Where should I send it?",
        a: "Send it in the ChessDojo Discord. Feedback from active players is the best way to make the library better.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <main>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <header className="mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-heading text-xs uppercase tracking-widest text-accent">
            Help &amp; Guidance
          </span>
          <h1 className="mt-4 font-display text-5xl uppercase tracking-tight text-white sm:text-6xl">
            DojoBooks FAQ
          </h1>
          <p className="mt-3 text-lg text-neutral-300">
            A ChessDojo guide to using the book library, finding the right books,
            and connecting your study with the Dojo training program.
          </p>
        </header>

        <div className="space-y-10">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="mb-3 font-heading text-sm uppercase tracking-widest text-accent">
                {section.title}
              </h2>
              <div className="space-y-3">
                {section.items.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-xl border border-line bg-surface px-5 py-4"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-base uppercase tracking-wide text-white [&::-webkit-details-marker]:hidden">
                      <span>{item.q}</span>
                      <span className="shrink-0 text-xl leading-none text-accent transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 leading-relaxed text-neutral-300">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10">
          <SuggestBookCTA />
        </div>
      </div>

      <CommunityCTA />
    </main>
  );
}
