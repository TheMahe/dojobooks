export function StarRating({
  rating,
  className = "text-base",
}: {
  rating: number;
  className?: string;
}) {
  const pct = (Math.max(0, Math.min(5, rating)) / 5) * 100;
  return (
    <span
      className={`relative inline-block leading-none ${className}`}
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
      role="img"
    >
      <span className="whitespace-nowrap text-neutral-700" aria-hidden="true">
        ★★★★★
      </span>
      <span
        className="absolute inset-0 overflow-hidden whitespace-nowrap text-accent"
        style={{ width: `${pct}%` }}
        aria-hidden="true"
      >
        ★★★★★
      </span>
    </span>
  );
}
