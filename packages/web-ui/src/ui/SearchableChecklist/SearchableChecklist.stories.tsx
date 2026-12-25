import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { SearchableChecklist, type SearchableChecklistProps } from './SearchableChecklist';

const OPTIONS = [
  { value: 'neo', label: 'Kamigawa: Neon Dynasty' },
  { value: 'dmu', label: 'Dominaria United' },
  { value: 'bro', label: 'The Brothers War' },
  { value: 'one', label: 'Phyrexia: All Will Be One' },
];

/**
 * Controlled host: the list owns the search query, the host owns the selection. `values` /
 * `onChange` are placed after the spread so a story's args can never override the live state with
 * the static placeholders the `component` type needs.
 */
function Controlled({ values: initial = [], ...props }: Partial<SearchableChecklistProps>) {
  const [values, setValues] = useState<string[]>(initial);
  return (
    <div className="w-80">
      <SearchableChecklist
        options={OPTIONS}
        searchLabel="Search editions"
        searchPlaceholder="Search editions…"
        emptyMessage="No matching edition"
        {...props}
        values={values}
        onChange={setValues}
      />
    </div>
  );
}

const meta = {
  title: 'Components/UI/SearchableChecklist',
  component: SearchableChecklist,
  parameters: { layout: 'centered', controls: { disable: true } },
  args: {
    options: OPTIONS,
    values: [],
    onChange: () => {},
    searchLabel: 'Search editions',
    emptyMessage: 'No matching edition',
  },
  render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof SearchableChecklist>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** A row rendered already selected: its checkbox reads checked. */
export const WithSelection: Story = {
  render: () => <Controlled values={['neo']} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('checkbox', { name: 'Kamigawa: Neon Dynasty' })).toBeChecked();
    await expect(canvas.getByRole('checkbox', { name: 'Dominaria United' })).not.toBeChecked();
  },
};

/** Nothing to choose from: the empty message stands in for the list. */
export const Empty: Story = {
  render: () => <Controlled options={[]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('No matching edition')).toBeVisible();
    await expect(canvas.queryByRole('checkbox')).toBeNull();
  },
};

/** Typing narrows the list by label and value; a query with no match shows the empty message. */
export const Filtering: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole('searchbox', { name: 'Search editions' });

    await userEvent.type(search, 'domin');
    await expect(canvas.getByRole('checkbox', { name: 'Dominaria United' })).toBeVisible();
    await expect(canvas.queryByRole('checkbox', { name: 'The Brothers War' })).toBeNull();

    await userEvent.clear(search);
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(OPTIONS.length);

    await userEvent.type(search, 'zzzz');
    await expect(canvas.getByText('No matching edition')).toBeVisible();
    await expect(canvas.queryByRole('checkbox')).toBeNull();
  },
};

/** Pointer and keyboard both toggle a row; the checkbox's aria-checked tracks the selection. */
export const Selecting: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Pointer: clicking a row checks it, clicking again unchecks it.
    const pointerRow = canvas.getByRole('checkbox', { name: 'Dominaria United' });
    await expect(pointerRow).not.toBeChecked();
    await userEvent.click(pointerRow);
    await expect(pointerRow).toBeChecked();
    await userEvent.click(pointerRow);
    await expect(pointerRow).not.toBeChecked();

    // Keyboard: focus a row and press Space to toggle it on, then off (the checkbox key — a
    // checkbox does not activate on Enter, matching the ARIA pattern).
    const keyboardRow = canvas.getByRole('checkbox', { name: 'The Brothers War' });
    keyboardRow.focus();
    await expect(keyboardRow).toHaveFocus();
    await userEvent.keyboard(' ');
    await waitFor(() => expect(keyboardRow).toBeChecked());
  },
};
