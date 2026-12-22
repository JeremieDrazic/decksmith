import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { ActiveFilterChips } from './ActiveFilterChips';

const meta = {
  title: 'Components/Cards/ActiveFilterChips',
  component: ActiveFilterChips,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    colors: ['U', 'R'],
    rarity: 'mythic',
    onRemoveColor: fn(),
    onRemoveRarity: fn(),
    onReset: fn(),
  },
} satisfies Meta<typeof ActiveFilterChips>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ColoursOnly: Story = { args: { rarity: '' } };

export const Empty: Story = { args: { colors: [], rarity: '' } };

export const Interaction: Story = {
  // Each chip's dismiss removes its own filter; reset clears everything.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Blue filter' }));
    await expect(args.onRemoveColor).toHaveBeenCalledWith('U');

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Mythic filter' }));
    await expect(args.onRemoveRarity).toHaveBeenCalledOnce();

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(args.onReset).toHaveBeenCalledOnce();
  },
};
