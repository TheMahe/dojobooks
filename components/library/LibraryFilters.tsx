"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FacetOption, LibraryFacets } from "@/lib/libraryFilter";
import { normalize } from "@/lib/search";
import { useLibraryUrl, toggleValue } from "./useLibraryUrl";

// The /library facet panel. Rendered in the desktop sidebar and inside the
// mobile FilterDrawer (ids are generated with useId so both instances can
// coexist). Every control updates the URL immediately — see useLibraryUrl.
//
// Group semantics: OR inside a group, AND between groups (lib/libraryFilter.ts).

// ── Collapsible section ──────────────────────────────────────────────────────
function Section({
  title,
  activeCount,
  defaultOpen = false,
  children,
}: {
  title: string;
  activeCount: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  // Open by default when the group already has active filters so a restored
  // URL shows its selections without hunting.
  const [open, setOpen] = useState(defaultOpen || activeCount > 0);
  const regionId = useId();
  return (
    <div className="border-b border-line py-3 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={regionId}
        className="flex w-full items-center justify-between gap-2 py-1 text-left"
      >
        <span className="font-heading text-xs uppercase tracking-widest text-neutral-300">
          {title}
          {activeCount > 0 && (
            <span className="ml-2 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-black">
              {activeCount}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className={`text-neutral-500 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
        >
          ›
        </span>
      </button>
      <div id={regionId} hidden={!open} className="pt-2">
        {children}
      </div>
    </div>
  );
}

// ── Chip multi-select (Category / Rating / Difficulty) ──────────────────────
function ChipGroup({
  options,
  selected,
  onToggle,
  name,
}: {
  options: FacetOption[];
  selected: string[];
  onToggle: (value: string) => void;
  name: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={name}>
      {options.map((o) => {
        const active = selected.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onToggle(o.value)}
            aria-pressed={active}
            className={`rounded-full border px-2.5 py-1 font-heading text-xs uppercase tracking-wide transition-colors ${
              active
                ? "border-accent bg-accent text-black"
                : o.count === 0
                  ? "border-line bg-surface-2 text-neutral-600 hover:border-neutral-600"
                  : "border-line bg-surface-2 text-neutral-300 hover:border-neutral-500 hover:text-white"
            }`}
          >
            {active && <span aria-hidden="true">✓ </span>}
            {o.label}
            <span className={active ? "ml-1 opacity-70" : "ml-1 text-neutral-500"}>
              {o.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ── Checklist (optionally searchable) for Author / Publisher / Topic / etc. ──
function CheckList({
  options,
  selected,
  onToggle,
  searchable = false,
  searchPlaceholder = "Search…",
  name,
  maxVisible = 8,
}: {
  options: FacetOption[];
  selected: string[];
  onToggle: (value: string) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  name: string;
  maxVisible?: number;
}) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const q = normalize(query);

  // Selected options pin to the top so an active choice is never hidden.
  const matching = q
    ? options.filter((o) => normalize(o.label).includes(q))
    : options;
  const pinned = matching.filter((o) => selected.includes(o.value));
  const rest = matching.filter((o) => !selected.includes(o.value));
  const visible = showAll || q ? [...pinned, ...rest] : [...pinned, ...rest].slice(0, maxVisible);
  const hiddenCount = matching.length - visible.length;

  return (
    <div>
      {searchable && (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={`Search ${name}`}
          className="mb-2 w-full rounded-lg border border-line bg-background px-3 py-1.5 text-sm text-white placeholder:text-neutral-500 focus:border-accent"
        />
      )}
      <ul className="max-h-56 space-y-0.5 overflow-y-auto pr-1" aria-label={name}>
        {visible.map((o) => {
          const active = selected.includes(o.value);
          return (
            <li key={o.value}>
              <label
                className={`flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-sm transition-colors hover:bg-surface-2 ${
                  active ? "text-white" : o.count === 0 ? "text-neutral-600" : "text-neutral-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => onToggle(o.value)}
                  className="h-3.5 w-3.5 shrink-0 accent-[#F5820D]"
                />
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                <span className="shrink-0 text-xs text-neutral-500">{o.count}</span>
              </label>
            </li>
          );
        })}
        {visible.length === 0 && (
          <li className="px-1.5 py-1 text-sm text-neutral-500">No matches.</li>
        )}
      </ul>
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-1 font-heading text-xs uppercase tracking-wide text-accent hover:underline"
        >
          Show all ({matching.length})
        </button>
      )}
      {showAll && !q && matching.length > maxVisible && (
        <button
          type="button"
          onClick={() => setShowAll(false)}
          className="mt-1 font-heading text-xs uppercase tracking-wide text-neutral-500 hover:text-white"
        >
          Show fewer
        </button>
      )}
    </div>
  );
}

// ── Tri-state (All / Yes / No) control ───────────────────────────────────────
function TriState({
  label,
  value,
  yesLabel,
  noLabel,
  yesCount,
  onChange,
}: {
  label: string;
  value: boolean | undefined;
  yesLabel: string;
  noLabel: string;
  yesCount: number;
  onChange: (next: boolean | undefined) => void;
}) {
  const states: { key: string; label: string; v: boolean | undefined }[] = [
    { key: "all", label: "All", v: undefined },
    { key: "yes", label: `${yesLabel} (${yesCount})`, v: true },
    { key: "no", label: noLabel, v: false },
  ];
  return (
    <fieldset className="mb-3 last:mb-0">
      <legend className="mb-1.5 text-sm text-neutral-300">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {states.map((s) => {
          const active = value === s.v;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => onChange(s.v)}
              aria-pressed={active}
              className={`rounded-full border px-2.5 py-1 font-heading text-xs uppercase tracking-wide transition-colors ${
                active
                  ? "border-accent bg-accent text-black"
                  : "border-line bg-surface-2 text-neutral-300 hover:border-neutral-500 hover:text-white"
              }`}
            >
              {active && <span aria-hidden="true">✓ </span>}
              {s.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

// ── Year range ───────────────────────────────────────────────────────────────
function YearRange({
  min,
  max,
  bounds,
  knownCount,
  onChange,
}: {
  min?: number;
  max?: number;
  bounds: { min: number; max: number };
  knownCount: number;
  onChange: (next: { yearMin?: number; yearMax?: number }) => void;
}) {
  const [minText, setMinText] = useState(min?.toString() ?? "");
  const [maxText, setMaxText] = useState(max?.toString() ?? "");
  const minId = useId();
  const maxId = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync when the URL changes externally (chips / clear all / back button) —
  // state adjusted during render, per the React "derived state" pattern.
  const [prevRange, setPrevRange] = useState({ min, max });
  if (prevRange.min !== min || prevRange.max !== max) {
    setPrevRange({ min, max });
    setMinText(min?.toString() ?? "");
    setMaxText(max?.toString() ?? "");
  }

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  function parse(text: string): number | undefined {
    const n = Number.parseInt(text, 10);
    return Number.isFinite(n) && n >= 1000 && n <= 9999 ? n : undefined;
  }

  function schedule(nextMin: string, nextMax: string) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      onChange({ yearMin: parse(nextMin), yearMax: parse(nextMax) });
    }, 600);
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <label htmlFor={minId} className="sr-only">
          Minimum publication year
        </label>
        <input
          id={minId}
          type="number"
          inputMode="numeric"
          min={bounds.min}
          max={bounds.max}
          placeholder={String(bounds.min)}
          value={minText}
          onChange={(e) => {
            setMinText(e.target.value);
            schedule(e.target.value, maxText);
          }}
          className="w-full rounded-lg border border-line bg-background px-3 py-1.5 text-sm text-white placeholder:text-neutral-600 focus:border-accent"
        />
        <span className="text-neutral-500" aria-hidden="true">
          –
        </span>
        <label htmlFor={maxId} className="sr-only">
          Maximum publication year
        </label>
        <input
          id={maxId}
          type="number"
          inputMode="numeric"
          min={bounds.min}
          max={bounds.max}
          placeholder={String(bounds.max)}
          value={maxText}
          onChange={(e) => {
            setMaxText(e.target.value);
            schedule(minText, e.target.value);
          }}
          className="w-full rounded-lg border border-line bg-background px-3 py-1.5 text-sm text-white placeholder:text-neutral-600 focus:border-accent"
        />
      </div>
      <p className="mt-1.5 text-xs text-neutral-500">
        Matches the {knownCount} books with a known publication year.
      </p>
    </div>
  );
}

// ── The panel ────────────────────────────────────────────────────────────────
export function LibraryFilters({ facets }: { facets: LibraryFacets }) {
  const { state, apply } = useLibraryUrl();

  return (
    <div>
      <Section title="Category" activeCount={state.categories.length} defaultOpen>
        <ChipGroup
          name="Category"
          options={facets.categories}
          selected={state.categories}
          onToggle={(v) => apply({ categories: toggleValue(state.categories, v) })}
        />
      </Section>

      <Section title="Rating Range" activeCount={state.ratings.length} defaultOpen>
        <ChipGroup
          name="Rating range"
          options={facets.ratings}
          selected={state.ratings}
          onToggle={(v) => apply({ ratings: toggleValue(state.ratings, v) })}
        />
      </Section>

      <Section title="Difficulty" activeCount={state.difficulties.length} defaultOpen>
        <ChipGroup
          name="Difficulty"
          options={facets.difficulties}
          selected={state.difficulties}
          onToggle={(v) => apply({ difficulties: toggleValue(state.difficulties, v) })}
        />
      </Section>

      <Section
        title="ChessDojo"
        activeCount={
          (state.dojoReview !== undefined ? 1 : 0) +
          (state.programBook !== undefined ? 1 : 0) +
          (state.amazon !== undefined ? 1 : 0)
        }
        defaultOpen
      >
        <TriState
          label="ChessDojo review"
          value={state.dojoReview}
          yesLabel="Has review"
          noLabel="No review"
          yesCount={facets.dojoReviewCount}
          onChange={(v) => apply({ dojoReview: v })}
        />
        <TriState
          label="ChessDojo program"
          value={state.programBook}
          yesLabel="Program books"
          noLabel="Non-program"
          yesCount={facets.programBookCount}
          onChange={(v) => apply({ programBook: v })}
        />
        <TriState
          label="Amazon availability"
          value={state.amazon}
          yesLabel="Has Amazon link"
          noLabel="No link"
          yesCount={facets.amazonCount}
          onChange={(v) => apply({ amazon: v })}
        />
      </Section>

      <Section title="Author" activeCount={state.authors.length}>
        <CheckList
          name="Authors"
          options={facets.authors}
          selected={state.authors}
          onToggle={(v) => apply({ authors: toggleValue(state.authors, v) })}
          searchable
          searchPlaceholder="Search authors…"
        />
      </Section>

      <Section title="Publisher" activeCount={state.publishers.length}>
        <CheckList
          name="Publishers"
          options={facets.publishers}
          selected={state.publishers}
          onToggle={(v) => apply({ publishers: toggleValue(state.publishers, v) })}
          searchable
          searchPlaceholder="Search publishers…"
        />
      </Section>

      <Section title="Topic" activeCount={state.topics.length}>
        <CheckList
          name="Topics"
          options={facets.topics}
          selected={state.topics}
          onToggle={(v) => apply({ topics: toggleValue(state.topics, v) })}
          searchable
          searchPlaceholder="Search topics…"
        />
      </Section>

      <Section title="Book Type" activeCount={state.bookTypes.length}>
        <CheckList
          name="Book types"
          options={facets.bookTypes}
          selected={state.bookTypes}
          onToggle={(v) => apply({ bookTypes: toggleValue(state.bookTypes, v) })}
          maxVisible={12}
        />
      </Section>

      <Section title="Format" activeCount={state.formats.length}>
        <CheckList
          name="Formats"
          options={facets.formats}
          selected={state.formats}
          onToggle={(v) => apply({ formats: toggleValue(state.formats, v) })}
          maxVisible={8}
        />
      </Section>

      {/* Hidden gracefully when no book carries year metadata. */}
      {facets.yearBounds && (
        <Section
          title="Publication Year"
          activeCount={
            state.yearMin !== undefined || state.yearMax !== undefined ? 1 : 0
          }
        >
          <YearRange
            min={state.yearMin}
            max={state.yearMax}
            bounds={facets.yearBounds}
            knownCount={facets.yearKnownCount}
            onChange={(next) => apply(next)}
          />
        </Section>
      )}
    </div>
  );
}
