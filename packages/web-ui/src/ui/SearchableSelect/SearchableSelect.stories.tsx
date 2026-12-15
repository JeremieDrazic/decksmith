import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { SearchableSelect } from './SearchableSelect';

const meta = {
  title: 'Components/UI/SearchableSelect',
  component: SearchableSelect,
} satisfies Meta<typeof SearchableSelect>;
export default meta;
type Story = StoryObj<typeof SearchableSelect>;

function Example() {
  const [value, setValue] = useState('');
  return (
    <div className="w-72 rounded-surface bg-surface-raised p-4">
      <label htmlFor="edition-choice">Edition</label>
      <SearchableSelect
        id="edition-choice"
        label="Edition"
        emptyMessage="No matches"
        value={value}
        onChange={setValue}
        options={[
          { value: '', label: 'All editions' },
          { value: 'fdn', label: 'Foundations' },
          { value: 'cmm', label: 'Commander Masters' },
        ]}
      />
    </div>
  );
}

export const SearchByCode: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Edition' });
    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, 'fdn');
    await expect(canvas.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(input).toHaveValue('Foundations');
    await userEvent.click(input);
    await userEvent.type(input, 'xyz', { initialSelectionStart: 0, initialSelectionEnd: 11 });
    await expect(canvas.getByText('No matches')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(input).toHaveValue('Foundations'));
  },
};
