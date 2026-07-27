// Shared component (renders in server or client). Shows the Discord avatar when
// available, otherwise initials on a dark chip.
export function Avatar({
  name,
  image,
  size = 32,
}: {
  name?: string | null;
  image?: string | null;
  size?: number;
}) {
  const dimension = { width: size, height: size };
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name ?? "User avatar"}
        className="rounded-full object-cover"
        style={dimension}
        referrerPolicy="no-referrer"
      />
    );
  }
  const initials = (name ?? "?").trim().slice(0, 2).toUpperCase() || "?";
  return (
    <div
      className="flex items-center justify-center rounded-full border border-line bg-surface-2 font-heading font-semibold text-accent"
      style={{ ...dimension, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
