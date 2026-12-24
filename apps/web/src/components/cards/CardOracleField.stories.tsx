import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import '../../i18n';
import { CardOracleField } from './CardOracleField';

const meta = {
  title: 'Components/Cards/CardOracleField',
  component: CardOracleField,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { oracle: undefined, onOracleChange: fn(), wide: true },
} satisfies Meta<typeof CardOracleField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithValue: Story = { args: { oracle: 'draw a card' } };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  args: { wide: false },
};

export const Interaction: Story = {
  // Typing applies live (debounced); Enter applies immediately; the clear button and Escape
  // reset it. The field is a searchbox named by its "Oracle text" label.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('searchbox', { name: 'Oracle text' });
    await expect(input).toHaveAttribute('type', 'search');

    // Typing applies live after the quiet window — no Enter needed (like the other filters),
    // and the phrase is trimmed.
    await userEvent.type(input, 'draw a card');
    await waitFor(() => expect(args.onOracleChange).toHaveBeenLastCalledWith('draw a card'));
    await expect(input).toHaveFocus();

    // The clear button commits '' (the caller maps it to "no filter") and returns focus to
    // the now-empty field.
    const clear = canvas.getByRole('button', { name: 'Clear oracle text' });
    await userEvent.click(clear);
    await expect(args.onOracleChange).toHaveBeenLastCalledWith('');
    await waitFor(() => expect(input).toHaveValue(''));
    await expect(input).toHaveFocus();
    await expect(canvas.queryByRole('button', { name: 'Clear oracle text' })).toBeNull();

    // Enter applies immediately, trimmed — keyboard parity for power users.
    await userEvent.type(input, 'bolt{Enter}');
    await expect(args.onOracleChange).toHaveBeenLastCalledWith('bolt');

    // Escape clears too.
    await userEvent.keyboard('{Escape}');
    await expect(args.onOracleChange).toHaveBeenLastCalledWith('');
    await waitFor(() => expect(input).toHaveValue(''));
  },
};
