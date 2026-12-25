import { ChevronRight } from 'lucide-react';
import { type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { Text } from '../../typography/Text/Text';
import { Button } from '../Button/Button';

import { useSheetStack } from './SheetStack';

/**
 * A root row that opens a {@link SheetStackPage}: the filter's label, its current value, and a
 * chevron. Clicking — or Enter / Space — pushes `pageId`. Use inside a {@link SheetStackRoot} for a
 * selector whose option list is too large for an inline toggle group, so on a phone it opens a
 * sub-page instead of a popover stacked over the sheet. The accessible name is "label, value", so a
 * screen reader announces the current selection.
 *
 * @param label - The filter's name.
 * @param value - The current selection, shown muted beside the label (e.g. "Any format").
 * @param pageId - The id of the {@link SheetStackPage} this row opens.
 * @param className - Extra classes for the row.
 */
export function SheetStackRow({
  label,
  value,
  pageId,
  className,
}: {
  label: string;
  value?: ReactNode;
  pageId: string;
  className?: string;
}) {
  const { push } = useSheetStack();
  return (
    <Button
      variant="ghost"
      touch
      className={cn('w-full justify-between gap-2', className)}
      onClick={() => {
        push(pageId);
      }}
    >
      <span className="truncate">{label}</span>
      <span className="flex shrink-0 items-center gap-1.5">
        {value === undefined ? null : (
          <Text as="span" tone="muted">
            {value}
          </Text>
        )}
        <ChevronRight className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
      </span>
    </Button>
  );
}
