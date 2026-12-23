import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Rarity } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import { CardRarityPicker } from './CardRarityPicker';

/** Stateful host so the picker reflects the current selection. */
function Controlled({ wide = true }: { wide?: boolean }) {
  const [rarity, setRarity] = useState<Rarity | ''>('');
  return <CardRarityPicker rarity={rarity} onRarityChange={setRarity} wide={wide} />;
}

const meta = {
  title: 'Components/Cards/CardRarityPicker',
  component: CardRarityPicker,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { rarity: '', onRarityChange: () => {}, wide: true },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardRarityPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wide viewports: a single-select `Select`. */
export const Playground: Story = { render: () => <Controlled /> };

/** Narrow viewports: a toggle group with an explicit "all" option. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled wide={false} />,
};

export const Interaction: Story = {
  render: () => <Controlled />,
  // On wide viewports the rarity commits a single value by pointer. The value is part of
  // the combobox's accessible name (label + value) — an aria-label would hide it — so a
  // screen reader announces the current selection, not just "Rarity".
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole('combobox', { name: /rarity/i });
    await expect(trigger).toHaveAccessibleName(/rarity.*all rarities/i);

    await userEvent.click(trigger);
    await userEvent.click(await body.findByRole('option', { name: 'Mythic' }));
    await waitFor(() => expect(trigger).toHaveAccessibleName(/rarity.*mythic/i));
  },
};

export const MobileInteraction: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled wide={false} />,
  // On narrow viewports a rarity toggles by pointer and by keyboard; `aria-pressed`
  // follows, and selecting one deselects the others (single-select).
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const all = canvas.getByRole('button', { name: 'All rarities' });
    await expect(all).toHaveAttribute('aria-pressed', 'true');

    const mythic = canvas.getByRole('button', { name: 'Mythic' });
    await userEvent.click(mythic);
    await expect(mythic).toHaveAttribute('aria-pressed', 'true');
    await expect(all).toHaveAttribute('aria-pressed', 'false');
  },
};
