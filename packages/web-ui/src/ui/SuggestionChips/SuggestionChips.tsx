import { Text } from '../../typography/Text/Text';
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
  /**
   * The size of the field the suggestions sit under: 32 / 36 / 44px at sm / md / lg, with the
   * field's text. Pass the field's own size, so the row matches it (`lg` on a phone).
   */
  size: 'sm' | 'md' | 'lg';
};

/**
 * One-click suggestions under a filter field: each chip adds its value, then leaves the row
 * (the caller filters out what is already chosen) and hands focus to its neighbour, or to
 * `onEmptied` when it was the last one. Sized like the field above it (`size`). Renders nothing
 * when no suggestion is left, so an empty group is never announced.
 *
 * @example
 * <SuggestionChips
 *   label="Suggestions · Keyword"
 *   options={[{ value: 'Flying', label: 'Flying' }]}
 *   size="sm"
 *   onPick={(value) => add(value)}
 * />
 */
export function SuggestionChips({ label, options, onPick, onEmptied, size }: SuggestionChipsProps) {
  if (options.length === 0) {
    return null;
  }
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="suggestion-chips"
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => (
        <Button
          key={option.value}
          // The reviewed #229 exploration: a ghost button at the field's size, on the surface.
          size={size}
          variant="ghost"
          className="max-w-full min-w-0 bg-surface"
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
          <Text
            size={size === 'sm' ? 'xs' : 'sm'}
            className="min-w-0 truncate"
            title={option.label}
          >
            {option.label}
          </Text>
        </Button>
      ))}
    </div>
  );
}
