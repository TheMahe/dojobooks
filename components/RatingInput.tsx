"use client";

import { useId, useState } from "react";

export function RatingInput({
  name = "rating",
  defaultValue = 0,
}: {
  name?: string;
  defaultValue?: number;
}) {
  const [value, setValue] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  const active = hover || value;
  const groupId = useId();

  return (
    <fieldset className="flex items-center gap-2">
      <legend className="sr-only">Your rating</legend>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n}>
            <input
              id={`${groupId}-${n}`}
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => setValue(n)}
              required
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className="peer sr-only"
            />
            <label
              htmlFor={`${groupId}-${n}`}
              onMouseEnter={() => setHover(n)}
              className={`cursor-pointer rounded-sm text-3xl leading-none transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${
                n <= active
                  ? "text-accent"
                  : "text-neutral-700 hover:text-neutral-500"
              }`}
            >
              ★
            </label>
          </span>
        ))}
      </div>
      <span className="text-sm text-neutral-400">
        {value ? `${value}/5` : "Tap to rate"}
      </span>
    </fieldset>
  );
}
