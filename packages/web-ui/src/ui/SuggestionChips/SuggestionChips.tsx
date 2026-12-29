import { Button } from '../Button';

export type SuggestionChipOption = {
  value: string;
  label: string;
};

export type SuggestionChipsProps = {
  /** Names the group for assistive tech, e.g. "Suggestions · Keyword". */
  label: string;
  /** The suggestions still on offer; the caller leaves out the values already chosen. */
  options: SuggestionChipOption[];
  /** Called with the value of the suggestion pressed. */
  onPick: (value: string) => void;
  /**
   * Moves focus when the last suggestion is picked and the row empties: usually back to the
   * field. Without it, focus would fall to the page (WCAG 2.4.3).
   */
  onEmptied?: () => void;
};

/**
 * One-click suggestions under a filter field: each chip adds its value, then leaves the row
 * (the caller filters out what is already chosen) and hands focus to its neighbour, or to
 * `onEmptied` when it was the last one. Touch-sized (44px) on phones, compact from
 * `md`. Renders nothing when no suggestion is left, so an empty group is never announced.
 *
 * @example
 * <SuggestionChips
 *   label="Suggestions · Keyword"
 *   options={[{ value: 'Flying', label: 'Flying' }]}
 *   onPick={(value) => add(value)}
 * />
 */
export function SuggestionChips({ label, options, onPick, onEmptied }: SuggestionChipsProps) {
  if (options.length === 0) {
    return null;
  }
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="suggestion-chips"
      className="flex flex-wrap gap-1"
    >
      {options.map((option) => (
        <Button
          key={option.value}
          size="sm"
          variant="ghost"
          className="h-7 min-h-11 rounded-badge bg-surface px-2 text-sm md:h-7 md:min-h-7 md:text-xs"
          onClick={(event) => {
            // The picked chip leaves the row and unmounts: hand focus to its neighbour first, so a
            // keyboard user keeps their place and can go on picking.
            const chip = event.currentTarget;
            const neighbour = chip.nextElementSibling ?? chip.previousElementSibling;
            if (neighbour instanceof HTMLElement) {
              neighbour.focus();
            } else {
              onEmptied?.();
            }
            onPick(option.value);
          }}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
