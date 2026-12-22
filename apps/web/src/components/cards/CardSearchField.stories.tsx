import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { CardSearchField } from './CardSearchField';

const meta = {
  title: 'Components/Cards/CardSearchField',
  component: CardSearchField,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { value: '', onSearch: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardSearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithQuery: Story = { args: { value: 'bolt' } };

export const Interaction: Story = {
  // Typing then Enter commits the trimmed query (keyboard path); the clear button
  // resets and commits an empty query. The clear button has an accessible name.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Search cards' });

    await userEvent.type(input, '  bolt  ');
    await userEvent.keyboard('{Enter}');
    await expect(args.onSearch).toHaveBeenCalledWith('bolt');

    const clear = canvas.getByRole('button', { name: 'Clear search' });
    await userEvent.click(clear);
    await expect(args.onSearch).toHaveBeenLastCalledWith('');
    await expect(input).toHaveValue('');
  },
};
