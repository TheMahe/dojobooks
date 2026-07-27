import Link from "next/link";

export function Pagination({
  currentPage,
  totalPages,
  basePath,
  params = {},
  label = "Pages",
}: {
  currentPage: number;
  totalPages: number;
  basePath: string;
  params?: Record<string, string | undefined>;
  label?: string;
}) {
  if (totalPages <= 1) return null;

  function href(page: number) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) query.set(key, value);
    }
    if (page > 1) query.set("page", String(page));
    const search = query.toString();
    return `${basePath}${search ? `?${search}` : ""}`;
  }

  const linkClass =
    "rounded-lg border border-line px-4 py-2 font-heading text-sm uppercase tracking-wide text-neutral-200 transition-colors hover:border-accent hover:text-accent";

  return (
    <nav
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
      aria-label={label}
    >
      {currentPage > 1 && (
        <Link href={href(currentPage - 1)} className={linkClass}>
          ← Previous
        </Link>
      )}
      {Array.from({ length: totalPages }, (_, index) => index + 1).map(
        (page) => (
          <Link
            key={page}
            href={href(page)}
            aria-current={page === currentPage ? "page" : undefined}
            aria-label={`Page ${page}`}
            className={`flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 font-heading text-sm transition-colors ${
              page === currentPage
                ? "border-accent bg-accent text-black"
                : "border-line text-neutral-300 hover:border-accent hover:text-accent"
            }`}
          >
            {page}
          </Link>
        )
      )}
      {currentPage < totalPages && (
        <Link href={href(currentPage + 1)} className={linkClass}>
          Next →
        </Link>
      )}
    </nav>
  );
}
