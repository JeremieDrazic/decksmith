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
    const input = canvas.getByRole('textbox', { name: 'Search cards' });

    await userEvent.type(input, '  bolt  ');
    await userEvent.keyboard('{Enter}');
    await expect(args.onSearch).toHaveBeenLastCalledWith('bolt');

    const clear = canvas.getByRole('button', { name: 'Clear search' });
    await userEvent.click(clear);
    await expect(args.onSearch).toHaveBeenLastCalledWith('');
    await waitFor(() => expect(input).toHaveValue(''));
  },
};
