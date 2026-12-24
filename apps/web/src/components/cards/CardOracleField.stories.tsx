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
  // Typing commits nothing until Enter; Enter commits the trimmed phrase; the clear button
  // and Escape reset it. The field is a searchbox named by its "Oracle text" label.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('searchbox', { name: 'Oracle text' });
    await expect(input).toHaveAttribute('type', 'search');

    // Typing alone does not commit — the draft is local until Enter.
    await userEvent.type(input, '  draw a card  ');
    await expect(args.onOracleChange).not.toHaveBeenCalled();

    // Enter commits the trimmed phrase; the field stays focused (no remount).
    await userEvent.keyboard('{Enter}');
    await expect(args.onOracleChange).toHaveBeenLastCalledWith('draw a card');
    await expect(input).toHaveFocus();

    // The clear button commits '' (the caller maps it to "no filter") and returns focus to
    // the now-empty field.
    const clear = canvas.getByRole('button', { name: 'Clear oracle text' });
    await userEvent.click(clear);
    await expect(args.onOracleChange).toHaveBeenLastCalledWith('');
    await waitFor(() => expect(input).toHaveValue(''));
    await expect(input).toHaveFocus();
    await expect(canvas.queryByRole('button', { name: 'Clear oracle text' })).toBeNull();

    // Escape clears and commits too — keyboard parity with the clear button.
    await userEvent.type(input, 'flying');
    await userEvent.keyboard('{Escape}');
    await expect(args.onOracleChange).toHaveBeenLastCalledWith('');
    await waitFor(() => expect(input).toHaveValue(''));
  },
};
