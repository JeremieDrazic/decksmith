import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { ActiveFilterChips } from './ActiveFilterChips';

const CHIPS = [
  { key: 'q', label: '“bolt”' },
  { key: 'color:R', label: 'Red' },
  { key: 'rarity:mythic', label: 'Mythic' },
];

const meta = {
  title: 'Components/Cards/ActiveFilterChips',
  component: ActiveFilterChips,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { chips: CHIPS, onRemove: fn(), onClearAll: fn() },
} satisfies Meta<typeof ActiveFilterChips>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const SingleChip: Story = { args: { chips: [{ key: 'color:R', label: 'Red' }] } };

export const Interaction: Story = {
  // A chip is dismissed by pointer and by keyboard (its button is named for the
  // criterion); "clear all" drops everything.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    const removeRed = canvas.getByRole('button', { name: 'Remove Red filter' });
    await userEvent.click(removeRed);
    await expect(args.onRemove).toHaveBeenLastCalledWith('color:R');

    const removeMythic = canvas.getByRole('button', { name: 'Remove Mythic filter' });
    removeMythic.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onRemove).toHaveBeenLastCalledWith('rarity:mythic');

    await userEvent.click(canvas.getByRole('button', { name: 'Remove filters' }));
    await expect(args.onClearAll).toHaveBeenCalledOnce();
  },
};
