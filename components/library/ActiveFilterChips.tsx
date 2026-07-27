"use client";

import type { LibraryFacets } from "@/lib/libraryFilter";
import { countActiveFilters } from "@/lib/libraryParams";
import { useLibraryUrl } from "./useLibraryUrl";

// Removable chips for every active filter, shown above the results. The label
// for each slug comes from the facet lists (facets always include the selected
// values of their own group).

type Chip = { key: string; label: string; onRemove: () => void };

function labelFor(
  options: { value: string; label: string }[],
  value: string
): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

export function ActiveFilterChips({ facets }: { facets: LibraryFacets }) {
  const { state, apply, clearAll } = useLibraryUrl();

  const chips: Chip[] = [
    ...state.authors.map((v) => ({
      key: `author-${v}`,
      label: `Author: ${labelFor(facets.authors, v)}`,
      onRemove: () => apply({ authors: state.authors.filter((x) => x !== v) }),
    })),
    ...state.publishers.map((v) => ({
      key: `publisher-${v}`,
      label: `Publisher: ${labelFor(facets.publishers, v)}`,
      onRemove: () => apply({ publishers: state.publishers.filter((x) => x !== v) }),
    })),
    ...state.topics.map((v) => ({
      key: `topic-${v}`,
      label: `Topic: ${labelFor(facets.topics, v)}`,
      onRemove: () => apply({ topics: state.topics.filter((x) => x !== v) }),
    })),
    ...state.categories.map((v) => ({
      key: `category-${v}`,
      label: labelFor(facets.categories, v),
      onRemove: () => apply({ categories: state.categories.filter((x) => x !== v) }),
    })),
    ...state.ratings.map((v) => ({
      key: `rating-${v}`,
      label: `Rating: ${labelFor(facets.ratings, v)}`,
      onRemove: () => apply({ ratings: state.ratings.filter((x) => x !== v) }),
    })),
    ...state.difficulties.map((v) => ({
      key: `difficulty-${v}`,
      label: labelFor(facets.difficulties, v),
      onRemove: () => apply({ difficulties: state.difficulties.filter((x) => x !== v) }),
    })),
    ...state.bookTypes.map((v) => ({
      key: `bookType-${v}`,
      label: labelFor(facets.bookTypes, v),
      onRemove: () => apply({ bookTypes: state.bookTypes.filter((x) => x !== v) }),
    })),
    ...state.formats.map((v) => ({
      key: `format-${v}`,
      label: labelFor(facets.formats, v),
      onRemove: () => apply({ formats: state.formats.filter((x) => x !== v) }),
    })),
    ...(state.dojoReview !== undefined
      ? [
          {
            key: "dojoReview",
            label: state.dojoReview ? "Has ChessDojo Review" : "No ChessDojo Review",
            onRemove: () => apply({ dojoReview: undefined }),
          },
        ]
      : []),
    ...(state.programBook !== undefined
      ? [
          {
            key: "programBook",
            label: state.programBook ? "Program Books Only" : "Non-program Books",
            onRemove: () => apply({ programBook: undefined }),
          },
        ]
      : []),
    ...(state.amazon !== undefined
      ? [
          {
            key: "amazon",
            label: state.amazon ? "Has Amazon Link" : "No Amazon Link",
            onRemove: () => apply({ amazon: undefined }),
          },
        ]
      : []),
    ...(state.yearMin !== undefined || state.yearMax !== undefined
      ? [
          {
            key: "year",
            label: `Year: ${state.yearMin ?? "…"}–${state.yearMax ?? "…"}`,
            onRemove: () => apply({ yearMin: undefined, yearMax: undefined }),
          },
        ]
      : []),
  ];

  if (chips.length === 0) return null;
  const total = countActiveFilters(state);

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="region"
      aria-label="Active filters"
    >
      <span className="font-heading text-xs uppercase tracking-widest text-neutral-500">
        {total} active
      </span>
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          aria-label={`Remove filter ${chip.label}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 font-heading text-xs font-semibold uppercase tracking-wide text-black transition-colors hover:bg-accent-600"
        >
          {chip.label}
          <span aria-hidden="true">✕</span>
        </button>
      ))}
      <button
        type="button"
        onClick={clearAll}
        className="font-heading text-xs uppercase tracking-wide text-accent transition-colors hover:underline"
      >
        Clear all ✕
      </button>
    </div>
  );
}
