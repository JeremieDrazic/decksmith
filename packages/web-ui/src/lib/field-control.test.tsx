import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Input } from '../ui/Input/Input';
import { InputGroup } from '../ui/InputGroup/InputGroup';
import { NumberField, NumberFieldGroup } from '../ui/NumberField/NumberField';
import { Select, SelectTrigger } from '../ui/Select/Select';
import { Textarea } from '../ui/Textarea/Textarea';
import { FIELD_CONTROL } from './field-control';

afterEach(cleanup);

describe('shared field boundary contract', () => {
  it.each(Object.keys(FIELD_CONTROL.sizes) as (keyof typeof FIELD_CONTROL.sizes)[])(
    'keeps text, composite, select and numeric boundaries at the same %s density',
    (size) => {
      const view = render(
        <>
          <Input controlSize={size} data-testid="boundary" />
          <InputGroup controlSize={size} data-testid="boundary" />
          <Select>
            <SelectTrigger controlSize={size} data-testid="boundary" />
          </Select>
          <NumberField>
            <NumberFieldGroup size={size} data-testid="boundary" />
          </NumberField>
        </>
      );
      const boundaries = view.getAllByTestId('boundary');
      const heights = boundaries.map((node) =>
        [...node.classList].filter((token) => token.startsWith('h-')).join(' ')
      );
      expect(new Set(heights).size).toBe(1);
      expect(heights[0]).toBeTruthy();
      for (const boundary of boundaries) {
        expect(boundary.classList.contains('bg-surface')).toBe(true);
        expect(boundary.classList.contains('border-border-interactive')).toBe(true);
      }
    }
  );

  it('lets callers replace a boundary surface without dropping its keyboard focus treatment', () => {
    const view = render(
      <>
        <Input className="bg-surface-raised" data-testid="boundary" />
        <Textarea className="bg-surface-raised" data-testid="boundary" />
      </>
    );
    for (const boundary of view.getAllByTestId('boundary')) {
      expect(boundary.classList.contains('bg-surface-raised')).toBe(true);
      expect(boundary.classList.contains('bg-surface')).toBe(false);
      expect(boundary.classList.contains('focus-visible:ring-2')).toBe(true);
    }
  });

  it('keeps native input size independent of visual density', () => {
    const view = render(<Input aria-label="Card name" size={60} controlSize="sm" />);
    expect(view.getByRole('textbox').getAttribute('size')).toBe('60');
    expect(view.getByRole('textbox').classList.contains('h-8')).toBe(true);
  });
});
