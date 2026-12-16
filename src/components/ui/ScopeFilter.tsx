import React from "react";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { Check as CheckIcon, ChevronDown as ChevronDownIcon } from "lucide-react";

export type ScopeOption = { value: string; label: string; count?: number };

type ScopeFilterProps = {
  /** Plural noun for the button, for example "applications". */
  noun: string;
  label: string;
  options: ScopeOption[];
  selected: string[];
  onChange: (next: string[]) => void;
};

/** Summary for the button: "All applications", "edge-1" or "3 Edgelets". */
export function scopeSummary(noun: string, selected: string[]): string {
  if (selected.length === 0) return `All ${noun}`;
  if (selected.length === 1) return selected[0];
  return `${selected.length} ${noun}`;
}

/**
 * Multi-select scope picker for list pages (like a namespace picker): nothing
 * selected means everything is shown.
 */
export default function ScopeFilter({
  noun,
  label,
  options,
  selected,
  onChange,
}: ScopeFilterProps) {
  const [query, setQuery] = React.useState("");
  const visible = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    return term
      ? options.filter((option) => option.label.toLowerCase().includes(term))
      : options;
  }, [options, query]);

  return (
    <Listbox value={selected} onChange={onChange} multiple>
      <div className="relative">
        <span className="ds-label-sm mb-1 block">{label}</span>
        <ListboxButton
          className="ds-input flex items-center justify-between gap-2 text-start"
          style={{ minWidth: 200, maxWidth: 280 }}
        >
          <span className="truncate">{scopeSummary(noun, selected)}</span>
          <ChevronDownIcon size={16} className="shrink-0 text-ds-text-subtle" />
        </ListboxButton>
        <ListboxOptions
          anchor="bottom start"
          className="z-50 mt-1 w-[var(--button-width)] min-w-[240px] rounded-ds-md border border-ds-border bg-ds-surface-raised p-1 shadow-lg focus:outline-none"
        >
          <div className="p-1">
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.stopPropagation()}
              placeholder={`Find ${noun}`}
              aria-label={`Find ${noun}`}
              className="ds-input"
              style={{ maxWidth: "none" }}
            />
          </div>
          {selected.length > 0 ? (
            <button
              type="button"
              className="w-full rounded-ds-sm px-3 py-1.5 text-start text-sm text-ds-link hover:bg-ds-bg-subtle"
              onClick={() => onChange([])}
            >
              Show all {noun}
            </button>
          ) : null}
          <div className="max-h-64 overflow-y-auto">
            {visible.length === 0 ? (
              <p className="px-3 py-2 text-sm text-ds-text-subtle">No matches</p>
            ) : (
              visible.map((option) => (
                <ListboxOption
                  key={option.value}
                  value={option.value}
                  className="group flex cursor-pointer items-center gap-2 rounded-ds-sm px-3 py-1.5 text-sm text-ds-text data-[focus]:bg-ds-bg-subtle"
                >
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-ds-sm border border-ds-border-strong group-data-[selected]:border-ds-accent group-data-[selected]:bg-ds-accent">
                    <CheckIcon
                      size={12}
                      strokeWidth={3}
                      className="invisible text-ds-text-on-brand group-data-[selected]:visible"
                    />
                  </span>
                  <span className="truncate">{option.label}</span>
                  {option.count !== undefined ? (
                    <span className="ms-auto text-xs text-ds-text-subtle">
                      {option.count}
                    </span>
                  ) : null}
                </ListboxOption>
              ))
            )}
          </div>
        </ListboxOptions>
      </div>
    </Listbox>
  );
}

/** Options from rows, with a count per value, sorted by label. */
export function scopeOptions<T>(
  rows: T[],
  pick: (row: T) => string | undefined | null,
): ScopeOption[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = pick(row);
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, label: value, count }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** Rows whose value is in the selection; an empty selection keeps every row. */
export function applyScope<T>(
  rows: T[],
  selected: string[],
  pick: (row: T) => string | undefined | null,
): T[] {
  if (selected.length === 0) return rows;
  const wanted = new Set(selected);
  return rows.filter((row) => wanted.has(pick(row) ?? ""));
}

/** Selection kept for the browser tab, so it survives switching pages. */
export function useStoredScope(key: string): [string[], (next: string[]) => void] {
  const storageKey = `edgeops-console.scope.${key}`;
  const [selected, setSelected] = React.useState<string[]>(() => {
    try {
      const raw = globalThis.sessionStorage?.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
    } catch {
      return [];
    }
  });
  const update = React.useCallback(
    (next: string[]) => {
      setSelected(next);
      try {
        globalThis.sessionStorage?.setItem(storageKey, JSON.stringify(next));
      } catch {
        // keep the selection for this page only
      }
    },
    [storageKey],
  );
  return [selected, update];
}
