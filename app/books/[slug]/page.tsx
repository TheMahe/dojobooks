import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookBySlug, getBooks, parseList, slugify } from "@/lib/books";
import { AUTHOR_IMAGES, splitAuthors } from "@/lib/authors";
import { getGuidance, getNextBooks } from "@/lib/bookGuidance";
import { BookCover } from "@/components/BookCover";
import { AuthorAvatar } from "@/components/AuthorAvatar";
import { BookCard } from "@/components/BookCard";
import { StarRating } from "@/components/StarRating";
import { ReviewForm } from "@/components/ReviewForm";
import { VideoThumb } from "@/components/VideoThumb";
import { ShareButtons } from "@/components/ShareButtons";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DojoLogo } from "@/components/DojoLogo";
import { Avatar } from "@/components/Avatar";
import { SignInPanel } from "@/components/SignInPanel";
import { CommunityCTA } from "@/components/CommunityCTA";
import { getCachedSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) return { title: "Book not found" };
  const description = book.description.split("\n\n")[0].slice(0, 160);
  const images = book.coverUrl
    ? [{ url: book.coverUrl, alt: `Cover of ${book.title}` }]
    : undefined;
  return {
    title: `${book.title} by ${book.author}`,
    description,
    alternates: { canonical: `/books/${book.slug}` },
    openGraph: {
      type: "article",
      title: `${book.title} by ${book.author}`,
      description,
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: `${book.title} by ${book.author}`,
      description,
      images: book.coverUrl ? [book.coverUrl] : undefined,
    },
  };
}

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="font-heading text-xs uppercase tracking-widest text-neutral-500">
        {label}
      </dt>
      <dd className="text-sm text-neutral-200">{value}</dd>
    </div>
  );
}

function displayFormat(materialType: string, storedFormat: string | null) {
  switch (materialType) {
    case "chessable":
      return "Chessable course";
    case "course":
      return "Digital course";
    case "article":
      return "Article";
    case "unknown":
      return "Format to verify";
    default:
      return storedFormat;
  }
}

export default async function BookPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [book, session, allBooks] = await Promise.all([
    getBookBySlug(slug),
    getCachedSession(),
    getBooks(),
  ]);
  if (!book) notFound();

  const guidance = getGuidance(book);
  const nextBooks = getNextBooks(book, allBooks);
  const bookAuthors = splitAuthors(book.author).map((name) => {
    const authorSlug = slugify(name);
    return { name, slug: authorSlug, image: AUTHOR_IMAGES[authorSlug] ?? null };
  });
  const programRanges = parseList(book.programRatingRanges);
  const programCategories = parseList(book.programCategories);

  const programNotes = parseList(book.programNotes);
  const bookFormat = displayFormat(book.materialType, book.format);

  const currentUserId = session?.user?.id ?? null;
  const myReview = currentUserId
    ? book.reviews.find((r) => r.userId === currentUserId)
    : undefined;

  const topics = book.topics
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const paragraphs = book.description
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/library", label: "Library" },
          { label: book.title },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-[300px_1fr]">
        {/* Cover + actions */}
        <div className="mx-auto w-full max-w-[300px] lg:mx-0 lg:max-w-none lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-line">
            <BookCover
              coverUrl={book.coverUrl}
              title={book.title}
              author={book.author}
              category={book.category}
              eager
              sizes="300px"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {book.dojoVideoUrl && (
              <a
                href={book.dojoVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-accent px-5 py-3 text-center font-heading text-sm font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
              >
                ▶ Watch Dojo Review
              </a>
            )}
            {/* Amazon CTA: only a real affiliate link is shown. */}
            {book.affiliateUrl && (
              <>
                <a
                  href={book.affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored nofollow"
                  className="rounded-lg border border-line px-5 py-3 text-center font-heading text-sm font-semibold uppercase tracking-wide text-neutral-200 transition-colors hover:border-accent hover:text-accent"
                >
                  Find on Amazon (affiliate) ↗
                </a>
                <p className="text-center text-xs leading-5 text-neutral-500">
                  We may earn from qualifying purchases at no extra cost to you.
                </p>
              </>
            )}
          </div>
        </div>

        {/* Details */}
        <div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-line bg-surface-2 px-2.5 py-1 font-heading text-xs uppercase tracking-wide text-accent">
                {book.category}
              </span>
              <span className="rounded border border-accent/40 px-2.5 py-1 font-heading text-xs uppercase tracking-wide text-neutral-200">
                {book.strengthRange}
              </span>
              <span className="rounded border border-line px-2.5 py-1 font-heading text-xs uppercase tracking-wide text-neutral-400">
                {book.difficulty}
              </span>
              {book.dojoVideoUrl && (
                <span className="rounded bg-accent px-2.5 py-1 font-heading text-xs font-semibold uppercase tracking-wide text-black">
                  ▶ Dojo Video
                </span>
              )}
              {book.isProgramBook && (
                <span className="rounded border border-accent bg-accent/10 px-2.5 py-1 font-heading text-xs font-semibold uppercase tracking-wide text-accent">
                  ChessDojo Program Book
                </span>
              )}
            </div>
            <ShareButtons title={book.title} />
          </div>

          <h1 className="mt-4 font-display text-4xl uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
            {book.title}
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {bookAuthors.map((author) => (
              <Link
                key={author.slug}
                href={`/authors/${author.slug}`}
                className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface px-2.5 py-1.5 transition-colors hover:border-accent"
              >
                <AuthorAvatar
                  name={author.name}
                  image={author.image}
                  size={34}
                />
                <span className="pr-1 text-base font-semibold text-accent group-hover:text-white">
                  {author.name}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-3">
            <StarRating rating={book.avgRating} className="text-xl" />
            {book.reviewCount > 0 ? (
              <span className="text-neutral-300">
                <span className="font-semibold text-white">
                  {book.avgRating.toFixed(1)}
                </span>{" "}
                · {book.reviewCount}{" "}
                {book.reviewCount === 1 ? "review" : "reviews"}
              </span>
            ) : (
              <span className="text-neutral-500">Not yet rated</span>
            )}
          </div>

          {/* Dojo badges + book type tags */}
          {guidance.badges.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {guidance.badges.map((b) => (
                <span
                  key={b}
                  className="rounded bg-accent px-2.5 py-1 font-heading text-xs font-semibold uppercase tracking-wide text-black"
                >
                  {b}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-heading text-xs uppercase tracking-widest text-neutral-500">
              Book type
            </span>
            {guidance.bookTypes.map((t) => (
              <span
                key={t}
                className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-neutral-200"
              >
                {t}
              </span>
            ))}
          </div>

          {/* Quick facts */}
          <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-2 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-2">
            <Fact label="Difficulty" value={book.difficulty} />
            <Fact label="Category" value={book.category} />
            <Fact label="Rating" value={book.strengthRange} />
            {book.year != null && <Fact label="Year" value={String(book.year)} />}
            {book.publisher && <Fact label="Publisher" value={book.publisher} />}
            {book.pages != null && <Fact label="Pages" value={String(book.pages)} />}
            {bookFormat && <Fact label="Format" value={bookFormat} />}
          </dl>

          {/* ChessDojo Program Assignment */}
          {book.isProgramBook && (
            <section className="mt-6 rounded-2xl border border-accent/40 bg-accent/5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <DojoLogo className="h-5 w-auto" />
                <h2 className="font-heading text-sm uppercase tracking-widest text-accent">
                  ChessDojo Program Assignment
                </h2>
              </div>
              <p className="mt-2 text-neutral-200">
                This book is assigned in the ChessDojo training program.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="font-heading text-xs uppercase tracking-widest text-neutral-500">
                    Rating ranges
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {programRanges.map((r) => (
                      <span
                        key={r}
                        className="rounded border border-accent/40 px-2 py-0.5 font-heading text-xs uppercase tracking-wide text-neutral-200"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-heading text-xs uppercase tracking-widest text-neutral-500">
                    Training area
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {programCategories.map((c) => (
                      <span
                        key={c}
                        className="rounded bg-accent px-2 py-0.5 font-heading text-xs font-semibold uppercase tracking-wide text-black"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              {programNotes.length > 0 && (
                <div className="mt-4">
                  <p className="font-heading text-xs uppercase tracking-widest text-neutral-500">
                    Program notes
                  </p>
                  <ul className="mt-1.5 space-y-1 text-sm text-neutral-300">
                    {programNotes.map((n) => (
                      <li key={n}>· {n}</li>
                    ))}
                  </ul>
                </div>
              )}
              {book.needsProgramReview && (
                <p className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-sm text-amber-200">
                  The exact edition or format for this assignment is still being
                  verified.
                </p>
              )}
            </section>
          )}

          {/* About this book */}
          <section className="mt-8">
            <h2 className="font-heading text-sm uppercase tracking-widest text-accent">
              About this book
            </h2>
            <div className="mt-2 space-y-3">
              {paragraphs.map((p, i) => (
                <p key={i} className="text-lg leading-relaxed text-neutral-200">
                  {p}
                </p>
              ))}
            </div>
          </section>

          {/* ChessDojo Review */}
          {book.dojoVideoUrl && (
            <section className="mt-8 rounded-2xl border border-accent/40 bg-accent/5 p-5 sm:p-6">
              <h2 className="font-heading text-sm uppercase tracking-widest text-accent">
                ChessDojo Review
              </h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-[240px_1fr] sm:items-center">
                <a
                  href={book.dojoVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <VideoThumb
                    src={book.dojoVideoThumbnailUrl}
                    title={book.dojoVideoTitle ?? book.title}
                    className="transition-transform group-hover:scale-[1.02]"
                  />
                </a>
                <div>
                  <p className="font-heading text-lg uppercase leading-snug tracking-wide text-white">
                    {book.dojoVideoTitle}
                  </p>
                  <p className="mt-1 text-sm text-neutral-400">
                    {book.dojoVideoChannel ?? "ChessDojo"} · YouTube
                  </p>
                  <a
                    href={book.dojoVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-accent px-5 py-2.5 font-heading text-sm font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
                  >
                    ▶ Watch Dojo Review
                  </a>
                </div>
              </div>
            </section>
          )}

          {/* Before you read this */}
          <div className="mt-8 rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-heading text-sm uppercase tracking-widest text-accent">
              Before you read this
            </h2>
            <p className="mt-2 text-sm text-neutral-400">
              You&apos;ll get the most out of it once you&apos;re comfortable with:
            </p>
            <ul className="mt-3 space-y-1.5">
              {guidance.prerequisites.map((p) => (
                <li key={p} className="flex gap-2 text-neutral-200">
                  <span className="text-accent">✓</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Content sections */}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="font-heading text-sm uppercase tracking-widest text-accent">
                What this book teaches
              </h2>
              <p className="mt-2 text-neutral-200">{book.teaches}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="font-heading text-sm uppercase tracking-widest text-accent">
                Best for
              </h2>
              <p className="mt-2 text-neutral-200">{book.bestFor}</p>
            </div>
          </div>

          {/* How to study this book */}
          <div className="mt-4 rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-heading text-sm uppercase tracking-widest text-accent">
              How to study this book
            </h2>
            <p className="mt-2 text-neutral-200">{guidance.studyMethod}</p>
            <ul className="mt-4 space-y-2">
              {[guidance.useBoard, guidance.studyPace, guidance.repeatAdvice].map(
                (tip) => (
                  <li key={tip} className="flex gap-2 text-neutral-300">
                    <span className="text-accent">•</span>
                    <span>{tip}</span>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Common mistake */}
          <div className="mt-4 rounded-2xl border-l-4 border-red-500/60 bg-red-500/5 p-5">
            <h2 className="font-heading text-sm uppercase tracking-widest text-red-300">
              Common mistake
            </h2>
            <p className="mt-2 text-neutral-200">{guidance.commonMistake}</p>
          </div>

          {/* Dojo take — internal training note */}
          <div className="mt-4 rounded-2xl border-l-4 border-accent bg-accent/5 p-5">
            <div className="flex items-center gap-2">
              <DojoLogo className="h-5 w-auto" />
              <h2 className="font-heading text-sm uppercase tracking-widest text-accent">
                Dojo take
              </h2>
            </div>
            <p className="mt-2 text-neutral-100">{book.dojoTake}</p>
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-heading text-sm uppercase tracking-widest text-neutral-400">
              Who should skip it
            </h2>
            <p className="mt-2 text-neutral-300">{book.whoShouldSkip}</p>
          </div>

          {topics.length > 0 && (
            <div className="mt-4">
              <h2 className="mb-2 font-heading text-sm uppercase tracking-widest text-neutral-500">
                Main topics
              </h2>
              <div className="flex flex-wrap gap-2">
                {topics.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-line bg-surface-2 px-3 py-1 text-sm text-neutral-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Best next books */}
      {nextBooks.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-3xl uppercase tracking-tight text-white">
            Best next books
          </h2>
          <p className="mt-1 text-neutral-400">
            Where to go after {book.title} to keep moving your chess forward.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {nextBooks.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="mt-14">
        <h2 className="font-display text-3xl uppercase tracking-tight text-white">
          Community Reviews
        </h2>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="space-y-4">
            {book.reviews.length > 0 ? (
              book.reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-line bg-surface p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={review.user.name}
                        image={review.user.image}
                        size={36}
                      />
                      <div>
                        <p className="font-heading text-base uppercase tracking-wide text-white">
                          {review.user.name ?? "Dojo member"}
                          {review.userId === currentUserId && (
                            <span className="ml-2 rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-accent">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>
                    <StarRating rating={review.rating} className="text-sm" />
                  </div>
                  <p className="mt-3 text-neutral-200">{review.text}</p>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-12 text-center text-neutral-400">
                No reviews yet — sign in with Discord to be the first.
              </div>
            )}
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            {session?.user ? (
              <ReviewForm
                bookId={book.id}
                slug={book.slug}
                reviewer={{
                  name: session.user.name,
                  image: session.user.image,
                }}
                defaultRating={myReview?.rating ?? 0}
                defaultText={myReview?.text ?? ""}
                isEditing={Boolean(myReview)}
              />
            ) : (
              <SignInPanel redirectTo={`/books/${book.slug}`} />
            )}
          </div>
        </div>
      </section>

      <div className="mt-16">
        <CommunityCTA />
      </div>
    </main>
  );
}
