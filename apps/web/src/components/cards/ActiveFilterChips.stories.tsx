import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import type { Color, Rarity } from '@decksmith/schema/primitives/enums';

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

export const Empty: Story = {
  args: { colors: [], rarity: '' },
  // No active filter → the whole group is absent (nothing to dismiss or label).
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('group')).toBeNull();
  },
};

export const Interaction: Story = {
  // The group carries its accessible name (the pluralised active-filter count), and each
  // chip's dismiss fires its own callback; reset clears everything. (Focus survival on a
  // real removal is proven by FocusAfterRemoval, which actually unmounts the chip.)
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // Two colours + a rarity → "3 active filters".
    await expect(canvas.getByRole('group', { name: '3 active filters' })).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Blue filter' }));
    await expect(args.onRemoveColor).toHaveBeenCalledWith('U');

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Mythic filter' }));
    await expect(args.onRemoveRarity).toHaveBeenCalledOnce();

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(args.onReset).toHaveBeenCalledOnce();
  },
};

export const FocusAfterRemoval: Story = {
  // A stateful host so a dismiss actually unmounts the chip — the real WCAG 2.4.3 case:
  // when the button disappears, focus must land on the group, not the document body.
  render: function Render() {
    const [colors, setColors] = useState<Color[]>(['U', 'R']);
    const [rarity, setRarity] = useState<Rarity | ''>('mythic');
    return (
      <ActiveFilterChips
        colors={colors}
        rarity={rarity}
        onRemoveColor={(color) => setColors((prev) => prev.filter((c) => c !== color))}
        onRemoveRarity={() => setRarity('')}
        onReset={() => {
          setColors([]);
          setRarity('');
        }}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('group');

    // The first dismiss is reachable by Tab (not only by a programmatic focus).
    await userEvent.tab();
    const removeBlue = canvas.getByRole('button', { name: 'Remove Blue filter' });
    await expect(removeBlue).toHaveFocus();

    // Activating it by keyboard really removes the chip, and focus survives on the group.
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('button', { name: 'Remove Blue filter' })).toBeNull();
    await expect(group).toHaveFocus();
    await expect(document.body).not.toHaveFocus();

    // And again from the group to the next remaining chip.
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Remove Red filter' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('button', { name: 'Remove Red filter' })).toBeNull();
    await expect(group).toHaveFocus();
  },
};
