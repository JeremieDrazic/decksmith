import * as React from 'react';

import { cn } from '../../lib/cn';
import { FIELD_CONTROL } from '../../lib/field-control';

export type TextareaProps = React.ComponentProps<'textarea'>;

/**
 * Multi-line text input. Auto-sizes to content via field-sizing-content.
 * Error state is expressed via aria-invalid — set it from the form library.
 *
 * @example
 * <Textarea placeholder="Describe your deck strategy…" />
 *
 * @example
 * <Textarea aria-invalid={!!errors.notes} rows={4} />
 */
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex field-sizing-content min-h-16 w-full',
        FIELD_CONTROL.base,
        'px-3 py-2 text-sm placeholder:text-text-muted',
        className
      )}
      {...props}
    />
  );
}
