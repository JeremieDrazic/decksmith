import { useId, useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Field, FieldDescription, FieldError, FieldLabel } from '../Field/Field';
import {
  SearchableSelect,
  type SearchableSelectProps,
  type SearchOption,
} from './SearchableSelect';

const OPTIONS: SearchOption[] = [
  { value: '', label: 'All editions' },
  { value: 'fdn', label: 'Foundations', icon: <BookOpen aria-hidden="true" className="size-4" /> },
  { value: 'cmm', label: 'Commander Masters' },
];
const LONG_LABEL =
  'An exceptionally long edition name with a collector reference that must stay inside its field — ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMNOPQRSTUVWXYZ';
function Example(args: SearchableSelectProps) {
  const suffix = useId(),
    id = `${args.id}-${suffix}`,
    messageId = `${id}-message`;
  const [value, setValue] = useState(args.value);
  return (
    <div className="w-full max-w-sm rounded-surface bg-surface-raised p-4">
      <Button size="sm" variant="ghost" className="mb-3">
        Before field
      </Button>
      <Field invalid={args.invalid} className="gap-2">
        <FieldLabel variant="body" htmlFor={id}>
          {args.label}
        </FieldLabel>
        <SearchableSelect
          {...args}
          id={id}
          value={value}
          describedBy={messageId}
          onChange={(next) => {
            setValue(next);
            args.onChange(next);
          }}
        />
        {args.invalid ? (
          <FieldError id={messageId}>Choose an available edition.</FieldError>
        ) : (
          <FieldDescription id={messageId}>Search by name or edition code.</FieldDescription>
        )}
      </Field>
      <output aria-label="Selected edition" className="mt-3 block text-sm text-text-muted">
        {value || 'All editions'}
      </output>
      <Button size="sm" variant="ghost" className="mt-3">
        After field
      </Button>
    </div>
  );
}
const meta = {
  title: 'Components/UI/SearchableSelect',
  component: SearchableSelect,
  render: (args) => <Example key={args.value} {...args} />,
  parameters: {
    layout: 'padded',
    viewport: {
      options: { mobile: { name: 'Mobile 390', styles: { width: '390px', height: '844px' } } },
    },
  },
  args: {
    id: 'edition-choice',
    label: 'Edition',
    value: '',
    options: OPTIONS,
    emptyMessage: 'No matches',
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
    value: { control: 'select', options: ['', 'fdn', 'cmm'] },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    options: { control: false },
    onChange: { control: false },
    describedBy: { control: false },
  },
} satisfies Meta<typeof SearchableSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      // The list popup portals to the document body (it floats, not in-flow), so option and
      // live-region queries go through the body, not the canvas.
      body = within(document.body),
      input = canvas.getByRole('combobox', { name: 'Edition' });
    const after = canvas.getByRole('button', { name: 'After field' });
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(input);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const live = body.getByRole('status', { name: '' });
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(getComputedStyle(live).display).not.toBe('none');
    await userEvent.click(after);
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(after).toHaveFocus();
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.click(input);
    await userEvent.click(body.getByRole('option', { name: 'Commander Masters' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('cmm');
    await expect(input).toHaveValue('Commander Masters');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toHaveFocus();
    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, 'fdn');
    await expect(body.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('fdn');
    await expect(input).toHaveValue('Foundations');
    await expect(input).toHaveFocus();
  },
};
export const SearchByCode: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      body = within(document.body),
      input = canvas.getByRole('combobox', { name: 'Edition' });
    canvas.getByRole('button', { name: 'Before field' }).focus();
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.type(input, 'fdn');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(input).toHaveValue('Foundations');
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await userEvent.clear(input);
    await userEvent.type(input, 'xyz');
    await expect(body.getByRole('status', { name: '' })).toHaveTextContent(/No matches/);
    await userEvent.keyboard('{Enter}{Escape}');
    await waitFor(() => expect(input).toHaveValue('Foundations'));
    await expect(input).toHaveFocus();
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};
export const Selected: Story = {
  args: { value: 'fdn' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      body = within(document.body),
      input = canvas.getByRole('combobox', { name: 'Edition' });
    await expect(input).toHaveValue('Foundations');
    input.focus();
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('Foundations');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toHaveFocus();
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.click(body.getByRole('option', { name: 'All editions' }));
    await expect(args.onChange).toHaveBeenCalledWith('');
    await expect(input).toHaveValue('');
    await expect(canvas.getByRole('status', { name: 'Selected edition' })).toHaveTextContent(
      'All editions'
    );
  },
};
export const Disabled: Story = {
  args: { disabled: true, value: 'fdn' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      body = within(document.body),
      input = canvas.getByRole('combobox', { name: 'Edition' });
    await expect(input).toBeDisabled();
    await userEvent.click(input);
    await expect(body.queryByRole('listbox')).not.toBeInTheDocument();
    canvas.getByRole('button', { name: 'Before field' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After field' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};
export const Invalid: Story = {
  args: { value: 'fdn', invalid: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      input = canvas.getByRole('combobox', { name: 'Edition' });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Choose an available edition.');
    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, 'cmm');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenCalledWith('cmm');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
  },
};
export const EmptyOptions: Story = {
  args: { options: [] },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      body = within(document.body),
      input = canvas.getByRole('combobox', { name: 'Edition' });
    await userEvent.click(input);
    await expect(body.getByRole('status', { name: '' })).toHaveTextContent(/No matches/);
    await expect(body.queryAllByRole('option')).toHaveLength(0);
    await userEvent.keyboard('{ArrowDown}{Enter}{Escape}');
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(input).toHaveFocus();
  },
};
export const LongContent: Story = {
  args: { value: 'long', options: [{ value: 'long', label: LONG_LABEL }] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      body = within(document.body),
      input = canvas.getByRole('combobox', { name: 'Edition' });
    await expect(input).toHaveValue(LONG_LABEL);
    await userEvent.click(input);
    const option = body.getByRole('option', { name: LONG_LABEL });
    await expect(option.scrollWidth).toBeLessThanOrEqual(option.clientWidth + 1);
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth + 1);
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveFocus();
  },
};
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-start gap-4">
      {(['sm', 'md', 'lg'] as const).map((controlSize) => (
        <div key={controlSize} className="w-72">
          <Example {...args} controlSize={controlSize} label={`Edition ${controlSize}`} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const [size, height] of [
      ['sm', 32],
      ['md', 36],
      ['lg', 44],
    ] as const) {
      const input = canvas.getByRole('combobox', { name: `Edition ${size}` }),
        group = input.parentElement;
      if (!group) throw new Error('Missing field boundary');
      await expect(group.getBoundingClientRect().height).toBe(height);
    }
  },
};
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
  args: { controlSize: 'lg' },
  play: Playground.play,
};
export const Light: Story = { globals: { theme: 'light' }, play: Playground.play };
