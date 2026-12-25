import { useId, useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Field, FieldDescription, FieldLabel } from '../Field/Field';
import type { SearchOption } from '../SearchableSelect/SearchableSelect';
import { SearchableMultiSelect, type SearchableMultiSelectProps } from './SearchableMultiSelect';

const OPTIONS: SearchOption[] = [
  { value: 'fdn', label: 'Foundations', icon: <BookOpen aria-hidden="true" className="size-4" /> },
  { value: 'cmm', label: 'Commander Masters' },
  { value: 'mh3', label: 'Modern Horizons 3' },
];

function Example(args: SearchableMultiSelectProps) {
  const suffix = useId(),
    id = `${args.id}-${suffix}`,
    messageId = `${id}-message`;
  const [values, setValues] = useState(args.values);
  return (
    <div className="w-full max-w-sm rounded-surface bg-surface-raised p-4">
      <Button size="sm" variant="ghost" className="mb-3">
        Before field
      </Button>
      <Field className="gap-2">
        <FieldLabel variant="body" htmlFor={id}>
          {args.label}
        </FieldLabel>
        <SearchableMultiSelect
          {...args}
          id={id}
          values={values}
          describedBy={messageId}
          onChange={(next) => {
            setValues(next);
            args.onChange(next);
          }}
        />
        <FieldDescription id={messageId}>Search by name or edition code.</FieldDescription>
      </Field>
      <output aria-label="Selected editions" className="mt-3 block text-sm text-text-muted">
        {values.join(', ') || 'None'}
      </output>
      <Button size="sm" variant="ghost" className="mt-3">
        After field
      </Button>
    </div>
  );
}

const meta = {
  title: 'Components/UI/SearchableMultiSelect',
  component: SearchableMultiSelect,
  render: (args) => <Example {...args} />,
  parameters: {
    layout: 'padded',
    viewport: {
      options: { mobile: { name: 'Mobile 390', styles: { width: '390px', height: '844px' } } },
    },
  },
  args: {
    id: 'editions',
    label: 'Editions',
    values: [],
    options: OPTIONS,
    emptyMessage: 'No matches',
    removeLabel: (label: string) => `Remove ${label}`,
    placeholder: 'Any edition',
    onChange: fn(),
    controlSize: 'md',
    disabled: false,
    invalid: false,
  },
  argTypes: {
    controlSize: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      table: { type: { summary: 'sm | md | lg' }, defaultValue: { summary: 'md' } },
    },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    options: { control: false },
    onChange: { control: false },
    removeLabel: { control: false },
    describedBy: { control: false },
  },
} satisfies Meta<typeof SearchableMultiSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      // The list popup portals to the document body (it floats, not in-flow), so option queries go
      // through `body`; the field's own controls (input, chips) stay in the story canvas.
      body = within(document.body),
      input = canvas.getByRole('combobox', { name: 'Editions' });
    const after = canvas.getByRole('button', { name: 'After field' });
    // Opens on click, closes without selecting, and returns focus to the next control.
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(input);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(after);
    await expect(args.onChange).not.toHaveBeenCalled();
    // Pointer selects a first edition; the popup stays open for more (multiselect).
    await userEvent.click(input);
    await userEvent.click(body.getByRole('option', { name: 'Commander Masters' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['cmm']);
    await expect(canvas.getByRole('button', { name: 'Remove Commander Masters' })).toBeVisible();
    // Keyboard filters and adds a second edition.
    await userEvent.type(input, 'fdn');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['cmm', 'fdn']);
    // Each selection is a removable chip; its remove button clears just that one.
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Commander Masters' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn']);
    await expect(
      canvas.queryByRole('button', { name: 'Remove Commander Masters' })
    ).not.toBeInTheDocument();
  },
};

export const Preselected: Story = {
  args: { values: ['fdn', 'cmm'] },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Remove Foundations' })).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'Remove Commander Masters' })
    ).toBeInTheDocument();
    // Backspace on the empty input removes the last chip (Base UI chip navigation).
    const input = canvas.getByRole('combobox', { name: 'Editions' });
    input.focus();
    await userEvent.keyboard('{Backspace}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn']);
  },
};

export const EmptyOptions: Story = {
  args: { options: [] },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      body = within(document.body),
      input = canvas.getByRole('combobox', { name: 'Editions' });
    await userEvent.click(input);
    await expect(body.getByRole('status', { name: '' })).toHaveTextContent(/No matches/);
    await expect(body.queryAllByRole('option')).toHaveLength(0);
    // With nothing to highlight, confirming selects nothing, then Escape closes.
    await userEvent.keyboard('{Enter}{Escape}');
    await expect(args.onChange).not.toHaveBeenCalledWith(
      expect.arrayContaining([expect.anything()])
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true, values: ['fdn'] },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      body = within(document.body),
      input = canvas.getByRole('combobox', { name: 'Editions' });
    await expect(input).toBeDisabled();
    await userEvent.click(input);
    await expect(body.queryByRole('listbox')).not.toBeInTheDocument();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const Small: Story = {
  // The DS desktop size (32px): the chips adapt down to seat in the shorter row rather than
  // the control growing. The two preselected chips prove the single row stays on-scale, and
  // their remove button still works at the smaller size.
  args: { controlSize: 'sm', values: ['fdn'] },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Editions' });
    // On-scale height guard (real Chromium): a chip seats in a single 32px row (the DS `sm`
    // height) instead of drifting the control taller — the exact regression this scale fixes.
    // (When chips wrap to more rows the control grows on purpose; this asserts the single-row
    // floor.) The field is the input's grandparent: input → chips wrap → the bordered field that
    // carries the DS min-height (the chevron trigger sits beside the chips wrap, not inside it).
    const field = input.parentElement?.parentElement;
    await expect(field?.offsetHeight).toBe(32);
    const remove = canvas.getByRole('button', { name: 'Remove Foundations' });
    await userEvent.click(remove);
    await expect(args.onChange).toHaveBeenLastCalledWith([]);
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
  args: { controlSize: 'lg' },
  play: Playground.play,
};

export const Light: Story = { globals: { theme: 'light' }, play: Playground.play };
