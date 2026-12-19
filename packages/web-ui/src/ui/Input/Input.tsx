import { Input as InputPrimitive } from '@base-ui/react/input';
import * as React from 'react';

import { cn } from '../../lib/cn';
import { FIELD_CONTROL } from '../../lib/field-control';

export type InputProps = React.ComponentProps<'input'> & {
  controlSize?: keyof typeof FIELD_CONTROL.sizes;
};

/**
 * Single-line text input. controlSize controls visual height while native size keeps its HTML meaning. Error state via aria-invalid — set from the form library.
 * Use InputGroupInput inside InputGroup to strip border/radius.
 *
 * @example
 * <Input type="email" placeholder="you@example.com" />
 *
 * @example
 * <Input aria-invalid={!!errors.name} aria-describedby="name-error" />
 */
export function Input({ className, type, controlSize = 'md', ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        FIELD_CONTROL.base,
        FIELD_CONTROL.sizes[controlSize],
        'w-full px-3 py-1 placeholder:text-text-muted',
        'file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-text',
        className
      )}
      {...props}
    />
  );
}
