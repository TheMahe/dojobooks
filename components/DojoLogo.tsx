import Image from "next/image";

// The official ChessDojo gi mark (cropped from chessdojo-logo.png, white on
// transparent). Sizing is controlled by className (set a height, width auto).
export function DojoLogo({
  className = "h-9 w-auto",
}: {
  className?: string;
}) {
  return (
    <Image
      src="/chessdojo-gi.png"
      alt="ChessDojo"
      width={458}
      height={373}
      loading="eager"
      className={className}
    />
  );
}
