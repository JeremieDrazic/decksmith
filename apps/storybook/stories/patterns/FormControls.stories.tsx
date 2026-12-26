import { useId, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  Input,
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SearchableSelect,
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldDecrement,
  NumberFieldIncrement,
  Field,
  FieldLabel,
  Heading,
} from '../../../../packages/web-ui/src/index';

type Props = {
  size: 'sm' | 'md' | 'lg';
  state: 'ready' | 'invalid' | 'disabled';
  surface: 'page' | 'raised';
};

function Comparison({ size, state, surface }: Props) {
  const id = useId();
  const [choice, setChoice] = useState('commander');
  const [selected, setSelected] = useState('commander');
  const disabled = state === 'disabled';
  const invalid = state === 'invalid' || undefined;
  const labels = ['Text', 'Select', 'Combobox', 'Number', 'Composite'];
  const ids = labels.map((label) => `${id}-${label}`);
  const description = invalid ? `${id}-error` : undefined;
  const fields = [
    <Input
      key="text"
      id={ids[0]}
      controlSize={size}
      defaultValue="Commander"
      disabled={disabled}
      aria-invalid={invalid}
      aria-describedby={description}
    />,
    <Select
      key="select"
      value={selected}
      onValueChange={(value) => {
        if (value) setSelected(value);
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={ids[1]}
        controlSize={size}
        aria-invalid={invalid}
        aria-describedby={description}
      >
        <SelectValue>{selected === 'commander' ? 'Commander' : 'Modern'}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="commander">Commander</SelectItem>
        <SelectItem value="modern">Modern</SelectItem>
      </SelectContent>
    </Select>,
    <SearchableSelect
      key="combobox"
      id={ids[2] ?? ''}
      label="Combobox"
      searchLabel="Search formats"
      value={choice}
      onChange={setChoice}
      controlSize={size}
      disabled={disabled}
      invalid={invalid}
      describedBy={description}
      emptyMessage="No matches"
      options={[
        { value: 'commander', label: 'Commander' },
        { value: 'modern', label: 'Modern' },
      ]}
    />,
    <NumberField key="number" id={ids[3]} defaultValue={2} min={0} disabled={disabled}>
      <NumberFieldGroup size={size} className="w-full">
        <NumberFieldDecrement aria-label="Decrease quantity" />
        <NumberFieldInput
          aria-invalid={invalid}
          aria-describedby={description}
          className="min-w-0 flex-1"
        />
        <NumberFieldIncrement aria-label="Increase quantity" />
      </NumberFieldGroup>
    </NumberField>,
    <InputGroup key="composite" controlSize={size}>
      <InputGroupAddon className="text-inherit">€</InputGroupAddon>
      <InputGroupInput
        id={ids[4]}
        defaultValue="2.50"
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={description}
      />
    </InputGroup>,
  ];
  return (
    <section className={surface === 'raised' ? 'rounded-surface bg-surface-raised p-5' : 'p-5'}>
      <Heading as="h2" size="xl" className="mb-4">
        {size.toUpperCase()} · {state} · {surface}
      </Heading>
      <div data-control-row className="grid gap-4 md:grid-cols-5">
        {fields.map((control, index) => (
          <Field key={labels[index]} className="min-w-0">
            <FieldLabel variant="body" htmlFor={ids[index]}>
              {labels[index]}
            </FieldLabel>
            {control}
          </Field>
        ))}
      </div>
      {invalid ? (
        <p id={description} className="mt-3 text-sm text-error-text">
          Choose a valid value.
        </p>
      ) : null}
    </section>
  );
}
const meta = {
  title: 'Patterns/Form controls',
  component: Comparison,
  args: { size: 'md', state: 'ready', surface: 'raised' },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Comparison>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Text' });
    const select = canvas.getByRole('combobox', { name: 'Select' });
    const combo = canvas.getByRole('combobox', { name: 'Combobox' });
    const number = canvas.getByRole('textbox', { name: 'Number' });
    const boxes = [input, select, combo, number.parentElement].filter(
      (node): node is HTMLElement => node !== null
    );
    const styles = boxes.map((node) => getComputedStyle(node));
    await expect(new Set(boxes.map((node) => node.getBoundingClientRect().height)).size).toBe(1);
    await expect(new Set(styles.map((style) => style.backgroundColor)).size).toBe(1);
    await expect(new Set(styles.map((style) => style.borderRadius)).size).toBe(1);
    await userEvent.click(select);
    const option = await within(document.body).findByRole('option', { name: 'Modern' });
    await expect(getComputedStyle(option).borderRadius).toBe(getComputedStyle(select).borderRadius);
    await userEvent.click(option);
    await expect(select).toHaveTextContent('Modern');
    // The combobox trigger is a button; its search lives at the top of the popup.
    await userEvent.click(combo);
    await waitFor(() =>
      expect(within(document.body).getByRole('combobox', { name: 'Search formats' })).toHaveFocus()
    );
    await userEvent.keyboard('comm{ArrowDown}{Enter}');
    await expect(combo).toHaveTextContent('Commander');
  },
};
export const Small: Story = { ...Playground, args: { size: 'sm' } };
export const Large: Story = { ...Playground, args: { size: 'lg' } };
export const OnPage: Story = { ...Playground, args: { surface: 'page' } };
export const Light: Story = { ...Playground, globals: { theme: 'light' } };
export const Invalid: Story = {
  args: { state: 'invalid' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const text = canvas.getByRole('textbox', { name: 'Text' });
    const errorBorder = getComputedStyle(text).borderColor;
    const errorRing = getComputedStyle(text).getPropertyValue('--tw-ring-color');
    for (const [role, name] of [
      ['combobox', 'Select'],
      ['combobox', 'Combobox'],
      ['textbox', 'Number'],
      ['textbox', 'Composite'],
    ] as const) {
      const field = canvas.getByRole(role, { name });
      field.focus();
      const box = name === 'Select' || name === 'Combobox' ? field : field.parentElement;
      if (!box) throw new Error('Missing composite field');
      await waitFor(async () => {
        await expect(getComputedStyle(box).borderColor).toBe(errorBorder);
        await expect(getComputedStyle(box).getPropertyValue('--tw-ring-color')).toBe(errorRing);
      });
    }
  },
};
export const Disabled: Story = {
  args: { state: 'disabled' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('textbox', { name: 'Text' })).toBeDisabled();
    await expect(canvas.getByRole('combobox', { name: 'Select' })).toBeDisabled();
    await expect(canvas.getByRole('combobox', { name: 'Combobox' })).toBeDisabled();
    await expect(canvas.getByRole('textbox', { name: 'Number' })).toBeDisabled();
  },
};
export const AllSizes: Story = {
  render: (args) => (
    <div className="grid gap-5">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Comparison key={size} {...args} size={size} />
      ))}
    </div>
  ),
};
