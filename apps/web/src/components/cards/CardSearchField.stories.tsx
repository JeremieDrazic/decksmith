import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { InputGroup } from '@decksmith/web-ui';

import '../../i18n';
import { CardSearchField } from './CardSearchField';

const meta = {
  title: 'Components/Cards/CardSearchField',
  component: CardSearchField,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { value: '', onSearch: fn() },
  // The field renders InputGroup addons/input, so it must live inside an InputGroup.
  decorators: [
    (Story) => (
      <InputGroup className="max-w-md">
        <Story />
      </InputGroup>
    ),
  ],
} satisfies Meta<typeof CardSearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithQuery: Story = { args: { value: 'lightning' } };

export const Interaction: Story = {
  // Typing then Enter commits the trimmed query; the clear button commits an empty one.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // `type="search"` exposes the input as a searchbox, not a textbox.
    const input = canvas.getByRole('searchbox', { name: 'Search cards' });
    await expect(input).toHaveAttribute('type', 'search');

    await userEvent.type(input, '  bolt  ');
    await userEvent.keyboard('{Enter}');
    await expect(args.onSearch).toHaveBeenLastCalledWith('bolt');

    const clear = canvas.getByRole('button', { name: 'Clear search' });
    await userEvent.click(clear);
    await expect(args.onSearch).toHaveBeenLastCalledWith('');
    await waitFor(() => expect(input).toHaveValue(''));

    // Escape clears and commits too — keyboard parity with the clear button, and it
    // keeps the field from desyncing with the results under type="search".
    await userEvent.type(input, 'red');
    await userEvent.keyboard('{Escape}');
    await expect(args.onSearch).toHaveBeenLastCalledWith('');
    await waitFor(() => expect(input).toHaveValue(''));
  },
};
