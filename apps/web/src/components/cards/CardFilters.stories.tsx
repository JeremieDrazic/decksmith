import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import type { Color, Rarity } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import { CardFilters } from './CardFilters';

/** Stateful host so the toggles reflect selection (and `aria-pressed` can be asserted). */
function ControlledFilters() {
  const [colors, setColors] = useState<Color[]>([]);
  const [rarities, setRarities] = useState<Rarity[]>([]);
  return (
    <CardFilters
      colors={colors}
      rarities={rarities}
      onColorsChange={setColors}
      onRaritiesChange={setRarities}
      onReset={() => {
        setColors([]);
        setRarities([]);
      }}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardFilters',
  component: CardFilters,
  parameters: { layout: 'padded', controls: { disable: true } },
  // Defaults so the stateful-wrapper stories (render only) satisfy the required-args type;
  // those stories ignore these and drive the component through ControlledFilters.
  args: {
    colors: [],
    rarities: [],
    onColorsChange: () => {},
    onRaritiesChange: () => {},
    onReset: () => {},
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <ControlledFilters /> };

export const Preselected: Story = {
  args: {
    colors: ['U', 'R'],
    rarities: ['mythic'],
    onColorsChange: () => {},
    onRaritiesChange: () => {},
    onReset: () => {},
  },
};

export const Interaction: Story = {
  render: () => <ControlledFilters />,
  // Colours and rarities toggle by pointer and keyboard; `aria-pressed` follows the
  // selection; Reset (which appears once something is active) clears everything.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const white = canvas.getByRole('button', { name: 'White' });
    await expect(white).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(white);
    await expect(white).toHaveAttribute('aria-pressed', 'true');

    const red = canvas.getByRole('button', { name: 'Red' });
    red.focus();
    await userEvent.keyboard(' ');
    await expect(red).toHaveAttribute('aria-pressed', 'true');

    const rare = canvas.getByRole('button', { name: 'Rare' });
    await userEvent.click(rare);
    await expect(rare).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(canvas.getByRole('button', { name: 'White' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  },
};
