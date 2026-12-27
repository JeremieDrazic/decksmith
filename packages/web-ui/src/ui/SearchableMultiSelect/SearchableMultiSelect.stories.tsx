import { useId, useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Field, FieldDescription, FieldError, FieldLabel } from '../Field/Field';
import type { SearchOption } from '../SearchableSelect/SearchableSelect';
import { SearchableMultiSelect, type SearchableMultiSelectProps } from './SearchableMultiSelect';

const OPTIONS: SearchOption[] = [
  { value: 'fdn', label: 'Foundations', icon: <BookOpen aria-hidden="true" className="size-4" /> },
  { value: 'cmm', label: 'Commander Masters' },
  { value: 'mh3', label: 'Modern Horizons 3' },
  { value: 'mh2', label: 'Modern Horizons 2' },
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
      <Field invalid={args.invalid} className="gap-2">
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
        {args.invalid ? (
          <FieldError id={messageId}>Choose available editions.</FieldError>
        ) : (
          <FieldDescription id={messageId}>Search by name or edition code.</FieldDescription>
        )}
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

/** The in-place mode, as a sheet sub-page hosts it: the page title names the choice. */
function InlineExample(args: SearchableMultiSelectProps) {
  const suffix = useId();
  const [values, setValues] = useState(args.values);
  return (
    <div className="w-full max-w-sm rounded-surface bg-surface-raised p-4">
      <SearchableMultiSelect
        {...args}
        id={`${args.id}-${suffix}`}
        values={values}
        inline
        onChange={(next) => {
          setValues(next);
          args.onChange(next);
        }}
      />
      <output aria-label="Selected editions" className="mt-3 block text-sm text-text-muted">
        {values.join(', ') || 'None'}
      </output>
    </div>
  );
}

const meta = {
  title: 'Components/UI/SearchableMultiSelect',
  component: SearchableMultiSelect,
  render: (args) => <Example key={args.values.join(',')} {...args} />,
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
    searchLabel: 'Search editions',
    searchPlaceholder: 'Name or code',
    emptyMessage: 'No matches',
    placeholder: 'All editions',
    summaryLabel: (count: number) => `${String(count)} selected`,
    onChange: fn(),
    controlSize: 'md',
    disabled: false,
    invalid: false,
    inline: false,
  },
  argTypes: {
    controlSize: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      table: { type: { summary: 'sm | md | lg' }, defaultValue: { summary: 'md' } },
    },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    inline: { control: false },
    values: { control: false },
    options: { control: false },
    summaryLabel: { control: false },
    onChange: { control: false },
    describedBy: { control: false },
  },
} satisfies Meta<typeof SearchableMultiSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

// The popup portals to the document body, so popup queries go through the body.
const body = within(document.body);
const getTrigger = (canvasElement: HTMLElement, name = 'Editions') =>
  within(canvasElement).getByRole('combobox', { name });
const getSearch = () => body.getByRole('combobox', { name: 'Search editions' });
/** Opens by pointer and waits for the popup to be open and its search field focused. */
async function openByPointer(trigger: HTMLElement) {
  await userEvent.click(trigger);
  await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
  await waitFor(() => expect(getSearch()).toHaveFocus());
}

export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      trigger = getTrigger(canvasElement);
    // Closed: a button-like trigger summarising the selection, no chips inside.
    await expect(trigger.tagName).toBe('BUTTON');
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(trigger).toHaveTextContent('All editions');
    await expect(trigger).toHaveAccessibleDescription(
      'All editions Search by name or edition code.'
    );

    // Ticking keeps the popup open; the trigger summary follows the selection.
    await openByPointer(trigger);
    await expect(body.getByRole('dialog', { name: 'Editions' })).toBeInTheDocument();
    await expect(body.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    await userEvent.click(body.getByRole('option', { name: 'Foundations' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn']);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(trigger).toHaveTextContent('Foundations');
    await userEvent.click(body.getByRole('option', { name: 'Commander Masters' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn', 'cmm']);
    await expect(trigger).toHaveTextContent('2 selected');
    await expect(body.getByRole('option', { name: 'Foundations' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    // Ticking again toggles off.
    await userEvent.click(body.getByRole('option', { name: 'Foundations' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['cmm']);

    // An outside press closes and keeps the selection.
    await userEvent.click(canvas.getByRole('button', { name: 'After field' }));
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await expect(trigger).toHaveTextContent('Commander Masters');
    await expect(canvas.getByRole('status', { name: 'Selected editions' })).toHaveTextContent(
      'cmm'
    );
  },
};

export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      trigger = getTrigger(canvasElement);
    canvas.getByRole('button', { name: 'Before field' }).focus();
    await userEvent.tab();
    await expect(trigger).toHaveFocus();

    // Type-to-open, then several picks from one search: the search survives each tick.
    await userEvent.keyboard('modern');
    await waitFor(() => expect(getSearch()).toHaveValue('modern'));
    await expect(body.getAllByRole('option')).toHaveLength(2);
    await expect(args.onChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['mh3']);
    await expect(getSearch()).toHaveValue('modern');
    await expect(getSearch()).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['mh3', 'mh2']);
    await expect(trigger).toHaveTextContent('2 selected');

    // A search with no match announces it; Escape closes, keeps the selection, returns focus.
    await userEvent.clear(getSearch());
    await userEvent.keyboard('xyz');
    await expect(body.getByRole('status', { name: '' })).toHaveTextContent('No matches');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger).toHaveTextContent('2 selected');

    // Reopening starts from an empty search.
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(getSearch()).toHaveFocus());
    await expect(getSearch()).toHaveValue('');
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

export const Selected: Story = {
  args: { values: ['fdn', 'cmm'] },
  play: async ({ canvasElement, args }) => {
    const trigger = getTrigger(canvasElement);
    await expect(trigger).toHaveTextContent('2 selected');
    await openByPointer(trigger);
    for (const name of ['Foundations', 'Commander Masters'])
      await expect(body.getByRole('option', { name })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(body.getByRole('option', { name: 'Commander Masters' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn']);
    await expect(trigger).toHaveTextContent('Foundations');
  },
};

export const Disabled: Story = {
  args: { disabled: true, values: ['fdn'] },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      trigger = getTrigger(canvasElement);
    await expect(trigger).toBeDisabled();
    await userEvent.click(trigger);
    await expect(body.queryByRole('dialog')).not.toBeInTheDocument();
    canvas.getByRole('button', { name: 'Before field' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After field' })).toHaveFocus();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const Invalid: Story = {
  args: { invalid: true, values: ['fdn'] },
  play: async ({ canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    await expect(trigger).toHaveAttribute('aria-invalid', 'true');
    await expect(trigger).toHaveAccessibleDescription('Foundations Choose available editions.');
  },
};

export const EmptyOptions: Story = {
  args: { options: [] },
  play: async ({ canvasElement, args }) => {
    const trigger = getTrigger(canvasElement);
    await openByPointer(trigger);
    await expect(body.getByRole('status', { name: '' })).toHaveTextContent('No matches');
    await expect(body.queryAllByRole('option')).toHaveLength(0);
    await userEvent.keyboard('{ArrowDown}{Enter}{Escape}');
    await expect(args.onChange).not.toHaveBeenCalled();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-start gap-4">
      {(['sm', 'md', 'lg'] as const).map((controlSize) => (
        <div key={controlSize} className="w-72">
          <Example
            {...args}
            values={['fdn', 'cmm']}
            controlSize={controlSize}
            label={`Editions ${controlSize}`}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [size, height] of [
      ['sm', 32],
      ['md', 36],
      ['lg', 44],
    ] as const) {
      // One size is one height, whatever the selection: a summary never grows the control.
      const trigger = getTrigger(canvasElement, `Editions ${size}`);
      await expect(trigger.getBoundingClientRect().height).toBe(height);
      await openByPointer(trigger);
      const field = getSearch().parentElement;
      if (!field) throw new Error('Missing search field boundary');
      // Layout height: the popup's entry animation scales it, which a bounding rect would include.
      await expect(field.offsetHeight).toBe(height);
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(trigger).toHaveFocus());
    }
  },
};

export const Inline: Story = {
  render: (args) => <InlineExample key={args.values.join(',')} {...args} />,
  args: { inline: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      search = canvas.getByRole('combobox', { name: 'Editions Search editions' });
    await expect(body.queryByRole('dialog')).not.toBeInTheDocument();
    const list = canvas.getByRole('listbox', { name: 'Editions' });
    await expect(list).toHaveAttribute('aria-multiselectable', 'true');

    await userEvent.click(canvas.getByRole('option', { name: 'Foundations' }));
    await userEvent.click(canvas.getByRole('option', { name: 'Modern Horizons 3' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn', 'mh3']);
    await expect(canvas.getByRole('option', { name: 'Foundations' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    // Keyboard: search survives a tick.
    await userEvent.click(search);
    await userEvent.keyboard('modern');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn', 'mh3', 'mh2']);
    await expect(search).toHaveValue('modern');
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
  args: { controlSize: 'lg' },
  play: async (context) => {
    await Playground.play?.(context);
    await openByPointer(getTrigger(context.canvasElement));
    const popup = body.getByRole('dialog', { name: 'Editions' }).getBoundingClientRect();
    await expect(popup.left).toBeGreaterThanOrEqual(0);
    await expect(popup.right).toBeLessThanOrEqual(window.innerWidth);
    await userEvent.keyboard('{Escape}');
  },
};

export const MobileInline: Story = {
  ...Inline,
  globals: { viewport: { value: 'mobile', isRotated: false } },
  args: { inline: true, controlSize: 'lg' },
};

export const Light: Story = { globals: { theme: 'light' }, play: Playground.play };
