import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Rarity } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import { CardRarityPicker } from './CardRarityPicker';

/** Stateful host so the picker reflects the current selection. */
function Controlled({ wide = true }: { wide?: boolean }) {
  const [rarities, setRarities] = useState<Rarity[]>([]);
  return <CardRarityPicker rarities={rarities} onRaritiesChange={setRarities} wide={wide} />;
}

const meta = {
  title: 'Components/Cards/CardRarityPicker',
  component: CardRarityPicker,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { rarities: [], onRaritiesChange: () => {}, wide: true },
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

/** Wide viewports: a multiple `Select` (cards at any of the chosen rarities). */
export const Playground: Story = { render: () => <Controlled /> };

/** Narrow viewports: a multiple toggle group; nothing pressed means every rarity. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled wide={false} />,
};

export const Interaction: Story = {
  render: () => <Controlled />,
  // On wide viewports several rarities can be picked, by pointer and keyboard, and the list
  // stays open. The value is part of the combobox's accessible name (label + value), so a screen
  // reader announces the selection, kept in the schema's order whatever the picking order.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole('combobox', { name: /rarity/i });
    await expect(trigger).toHaveAccessibleName(/rarity.*all rarities/i);

    await userEvent.click(trigger);
    await userEvent.click(await body.findByRole('option', { name: 'Mythic' }));
    await userEvent.click(body.getByRole('option', { name: 'Rare' }));
    await waitFor(() => expect(trigger).toHaveAccessibleName(/rarity.*rare, mythic/i));
    await expect(body.getByRole('option', { name: 'Rare' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    // Picking a chosen one again removes it.
    await userEvent.click(body.getByRole('option', { name: 'Mythic' }));
    await waitFor(() => expect(trigger).toHaveAccessibleName(/rarity.*rare$/i));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const MobileInteraction: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled wide={false} />,
  // On narrow viewports rarities toggle by pointer and by keyboard; `aria-pressed` follows and
  // several stay pressed together. There is no "All" item: nothing pressed means every rarity.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button', { name: 'All rarities' })).toBeNull();

    const mythic = canvas.getByRole('button', { name: 'Mythic' });
    const rare = canvas.getByRole('button', { name: 'Rare' });
    await userEvent.click(mythic);
    rare.focus();
    await userEvent.keyboard(' ');
    await expect(mythic).toHaveAttribute('aria-pressed', 'true');
    await expect(rare).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(mythic);
    await expect(mythic).toHaveAttribute('aria-pressed', 'false');
  },
};
