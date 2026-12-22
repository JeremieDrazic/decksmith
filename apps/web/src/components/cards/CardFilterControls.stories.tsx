import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Color, Rarity } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import { CardFilterControls } from './CardFilterControls';

/** Stateful host so the toggles and the rarity picker reflect the selection. */
function Controlled({
  wide = true,
  ...props
}: {
  wide?: boolean;
  colorsOnly?: boolean;
  rarityOnly?: boolean;
}) {
  const [colors, setColors] = useState<Color[]>([]);
  const [rarity, setRarity] = useState<Rarity | ''>('');
  return (
    <CardFilterControls
      colors={colors}
      rarity={rarity}
      onColorsChange={setColors}
      onRarityChange={setRarity}
      wide={wide}
      {...props}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardFilterControls',
  component: CardFilterControls,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    colors: [],
    rarity: '',
    onColorsChange: () => {},
    onRarityChange: () => {},
    wide: true,
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardFilterControls>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

export const ColorsOnly: Story = { render: () => <Controlled colorsOnly /> };

export const RarityOnly: Story = { render: () => <Controlled rarityOnly /> };

export const Interaction: Story = {
  render: () => <Controlled />,
  // Colours toggle by pointer and keyboard (aria-pressed follows); the rarity Select
  // commits a single value by pointer.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const white = canvas.getByRole('button', { name: 'White' });
    await expect(white).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(white);
    await expect(white).toHaveAttribute('aria-pressed', 'true');

    const red = canvas.getByRole('button', { name: 'Red' });
    red.focus();
    await userEvent.keyboard(' ');
    await expect(red).toHaveAttribute('aria-pressed', 'true');

    // Rarity is a single-select Select on wide viewports (the Storybook browser default).
    const rarity = canvas.getByRole('combobox', { name: 'Rarity' });
    await userEvent.click(rarity);
    await userEvent.click(await body.findByRole('option', { name: 'Mythic' }));
    await waitFor(() => expect(rarity).toHaveTextContent('Mythic'));
  },
};
