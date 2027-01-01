import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { explorerSpeechLang } from "@/lib/explorer/speech-lang";

/**
 * A curated button grid for picking one structural category key (used
 * for product category, customer category, and marketing approach) —
 * the shared rendering behind all three "pick one of these" stages.
 * Deliberately generic: it knows nothing about WHICH category list
 * it's showing, only a list of ids and how to look up each one's
 * current-locale label, so adding a category later never means a new
 * component, only a new entry in structures.ts plus its translation.
 *
 * Text-only buttons are a real "mandatory reading" gap for Explorer
 * (OWNER-LEARNING-RULES.md): a non-reading child has no way to know
 * what a plain-text "Technology" or "Neighbors" button means. `icons`
 * (same order/length as `ids`) plus `isExplorer` switches to a larger,
 * icon-forward tap target with one group ReadAloudButton that reads
 * every option aloud — the existing translated label is kept, as
 * visible text and as the accessible name, so nothing is removed for
 * sighted/reading users or assistive tech; icons only add a
 * non-text-dependent path for Explorer.
 */
export function CategorySelect({
  ids,
  selectedId,
  onSelect,
  getLabel,
  icons,
  isExplorer,
  groupLabel,
}: {
  ids: string[];
  selectedId: string;
  onSelect: (id: string) => void;
  getLabel: (id: string) => string;
  icons?: string[];
  isExplorer?: boolean;
  groupLabel?: string;
}) {
  if (isExplorer && icons) {
    return (
      <div className="mt-2xs">
        <ReadAloudButton text={[groupLabel, ...ids.map(getLabel)].filter(Boolean).join(". ")} uiLocale={explorerSpeechLang()} />
        <div className="mt-2xs grid min-w-0 grid-cols-2 gap-xs sm:grid-cols-3">
          {ids.map((id, index) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-pressed={selectedId === id}
              aria-label={getLabel(id)}
              style={{ minHeight: 128 }}
              className={[
                "min-w-0 rounded-3xl border-4 p-xs text-center shadow-resting focus-visible:outline focus-visible:outline-4 focus-visible:outline-gold",
                selectedId === id ? "border-teal bg-teal/5" : "border-teal/30 bg-white",
              ].join(" ")}
            >
              <span aria-hidden="true" className="block text-5xl">{icons[index]}</span>
              <span aria-hidden="true" className="mt-2xs block text-sm font-medium text-ink/80">{getLabel(id)}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="mt-2xs grid grid-cols-2 gap-2xs sm:grid-cols-3">
      {ids.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          aria-pressed={selectedId === id}
          className={[
            "min-h-touch-min-child rounded-sm border-2 px-sm py-2xs text-left text-base font-medium",
            selectedId === id ? "border-teal bg-teal/5 text-teal-text" : "border-ink/15 text-ink/80",
          ].join(" ")}
        >
          {getLabel(id)}
        </button>
      ))}
    </div>
  );
}
