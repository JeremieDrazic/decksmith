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

/** The in-place mode, as a sheet sub-page hosts it: the page title names the choice. */
function InlineExample(args: SearchableSelectProps) {
  const suffix = useId();
  const [value, setValue] = useState(args.value);
  return (
    <div className="w-full max-w-sm rounded-surface bg-surface-raised p-4">
      <SearchableSelect
        {...args}
        id={`${args.id}-${suffix}`}
        value={value}
        inline
        onChange={(next) => {
          setValue(next);
          args.onChange(next);
        }}
      />
      <output aria-label="Selected edition" className="mt-3 block text-sm text-text-muted">
        {value || 'All editions'}
      </output>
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
    searchLabel: 'Search editions',
    searchPlaceholder: 'Name or code',
    emptyMessage: 'No matches',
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
    value: { control: 'select', options: ['', 'fdn', 'cmm'] },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    inline: { control: false },
    options: { control: false },
    onChange: { control: false },
    describedBy: { control: false },
  },
} satisfies Meta<typeof SearchableSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

// The popup portals to the document body (it floats above the page), so popup queries go through
// the body, not the canvas.
const body = within(document.body);
const getTrigger = (canvasElement: HTMLElement, name = 'Edition') =>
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
    // Closed: a button-like trigger that shows the committed choice, not an editable field.
    await expect(trigger.tagName).toBe('BUTTON');
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await expect(trigger).toHaveTextContent('All editions');
    await expect(trigger).toHaveAccessibleDescription(
      'All editions Search by name or edition code.'
    );

    // Opening moves focus into the search field at the top of a dialog named by the choice.
    await openByPointer(trigger);
    await expect(body.getByRole('dialog', { name: 'Edition' })).toBeInTheDocument();
    await expect(body.getAllByRole('option')).toHaveLength(3);
    // The empty-results live region stays rendered while empty, so its first message is announced.
    const live = body.getByRole('status', { name: '' });
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(getComputedStyle(live).display).not.toBe('none');

    // Escape dismisses without committing and returns focus to the trigger.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(args.onChange).not.toHaveBeenCalled();

    // A pointer pick commits, closes and returns focus to the trigger.
    await openByPointer(trigger);
    await userEvent.click(body.getByRole('option', { name: 'Commander Masters' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('cmm');
    await expect(trigger).toHaveTextContent('Commander Masters');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(trigger).toHaveFocus());

    // Reopening starts from an empty search, with the committed option marked selected.
    await openByPointer(trigger);
    await expect(getSearch()).toHaveValue('');
    await expect(body.getByRole('option', { name: 'Commander Masters' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    // An outside press dismisses without committing.
    await userEvent.click(canvas.getByRole('button', { name: 'After field' }));
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      trigger = getTrigger(canvasElement);
    canvas.getByRole('button', { name: 'Before field' }).focus();
    await userEvent.tab();
    await expect(trigger).toHaveFocus();

    // Enter opens; the search narrows by name or code; arrows highlight; Enter commits.
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(getSearch()).toHaveFocus());
    await userEvent.keyboard('fdn');
    await expect(body.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{ArrowDown}');
    await expect(getSearch()).toHaveAttribute(
      'aria-activedescendant',
      body.getByRole('option', { name: 'Foundations' }).id
    );
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('fdn');
    await expect(trigger).toHaveTextContent('Foundations');
    await waitFor(() => expect(trigger).toHaveFocus());

    // Type-to-open: printable keys on the trigger open the list with them searched, and never
    // commit on their own (the native typeahead of a select would).
    // A space typed before focus reaches the search field belongs to the draft, not to the trigger.
    await userEvent.keyboard('commander m');
    await waitFor(() => expect(getSearch()).toHaveValue('commander m'));
    await expect(body.getAllByRole('option')).toHaveLength(1);
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('cmm');
    await waitFor(() => expect(trigger).toHaveFocus());

    // A search with no match announces it; Enter commits nothing and Escape keeps the choice.
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(getSearch()).toHaveFocus());
    await userEvent.keyboard('xyz');
    await expect(body.getByRole('status', { name: '' })).toHaveTextContent('No matches');
    await expect(body.queryAllByRole('option')).toHaveLength(0);
    await userEvent.keyboard('{Enter}{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger).toHaveTextContent('Commander Masters');
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

export const Selected: Story = {
  args: { value: 'fdn' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      trigger = getTrigger(canvasElement);
    await expect(trigger).toHaveTextContent('Foundations');
    await openByPointer(trigger);
    await expect(body.getByRole('option', { name: 'Foundations' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    // The empty option is an explicit, committable choice.
    await userEvent.click(body.getByRole('option', { name: 'All editions' }));
    await expect(args.onChange).toHaveBeenCalledWith('');
    await expect(trigger).toHaveTextContent('All editions');
    await expect(canvas.getByRole('status', { name: 'Selected edition' })).toHaveTextContent(
      'All editions'
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: 'fdn' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      trigger = getTrigger(canvasElement);
    await expect(trigger).toBeDisabled();
    await expect(trigger).toHaveTextContent('Foundations');
    await userEvent.click(trigger);
    await expect(body.queryByRole('dialog')).not.toBeInTheDocument();
    canvas.getByRole('button', { name: 'Before field' }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After field' })).toHaveFocus();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const Invalid: Story = {
  args: { value: 'fdn', invalid: true },
  play: async ({ canvasElement, args }) => {
    const trigger = getTrigger(canvasElement);
    await expect(trigger).toHaveAttribute('aria-invalid', 'true');
    await expect(trigger).toHaveAccessibleDescription('Foundations Choose an available edition.');
    await openByPointer(trigger);
    await userEvent.keyboard('cmm');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenCalledWith('cmm');
    // Validity belongs to the caller: committing does not clear it.
    await expect(trigger).toHaveAttribute('aria-invalid', 'true');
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

export const LongContent: Story = {
  args: { value: 'long', options: [{ value: 'long', label: LONG_LABEL }] },
  play: async ({ canvasElement }) => {
    const trigger = getTrigger(canvasElement);
    // The trigger truncates on one line; the option wraps inside the popup.
    await expect(trigger).toHaveTextContent(LONG_LABEL);
    await expect(trigger.scrollWidth).toBeLessThanOrEqual(trigger.clientWidth + 1);
    await openByPointer(trigger);
    const option = body.getByRole('option', { name: LONG_LABEL });
    await expect(option.scrollWidth).toBeLessThanOrEqual(option.clientWidth + 1);
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth + 1);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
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
    for (const [size, height, chevron] of [
      ['sm', 32, 16],
      ['md', 36, 16],
      ['lg', 44, 20],
    ] as const) {
      const trigger = getTrigger(canvasElement, `Edition ${size}`);
      await expect(trigger.getBoundingClientRect().height).toBe(height);
      // The chevron follows the inline-icon scale, like every other selector's (Select's too).
      await expect(trigger.querySelector('svg:last-of-type')?.getBoundingClientRect().width).toBe(
        chevron
      );
      // One size is one height: the search field in the popup matches its trigger.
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
  render: (args) => <InlineExample key={args.value} {...args} />,
  args: { inline: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement),
      // The visible choice name leads the search field's name where no trigger carries it.
      search = canvas.getByRole('combobox', { name: 'Edition Search editions' });
    // In place: no trigger and no popup; the list is always shown under its search field.
    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument();
    await expect(body.queryByRole('dialog')).not.toBeInTheDocument();
    await expect(canvas.getByRole('listbox', { name: 'Edition' })).toBeVisible();
    await expect(canvas.getAllByRole('option')).toHaveLength(3);

    // A pointer pick commits and the list stays in place, with the pick marked selected.
    await userEvent.click(canvas.getByRole('option', { name: 'Commander Masters' }));
    await expect(args.onChange).toHaveBeenLastCalledWith('cmm');
    await expect(canvas.getByRole('option', { name: 'Commander Masters' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    // Selecting never writes the label into the search field.
    await expect(search).toHaveValue('');

    // Keyboard: search, arrow to the match, Enter commits.
    await userEvent.click(search);
    await userEvent.keyboard('fdn');
    await expect(canvas.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('fdn');
    await expect(canvas.getByRole('status', { name: 'Selected edition' })).toHaveTextContent('fdn');

    // No match is announced in place.
    await userEvent.clear(search);
    await userEvent.keyboard('xyz');
    await expect(canvas.getByRole('status', { name: '' })).toHaveTextContent('No matches');
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
  args: { controlSize: 'lg' },
  play: async (context) => {
    await Playground.play?.(context);
    // The popup stays inside the phone viewport.
    await openByPointer(getTrigger(context.canvasElement));
    const popup = body.getByRole('dialog', { name: 'Edition' }).getBoundingClientRect();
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
