import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Color, Rarity } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import { CardFilterSheet } from './CardFilterSheet';

/** Stateful host so the sheet's filters toggle live, as on the real page. */
function ControlledSheet({ initialColors = [] }: { initialColors?: Color[] }) {
  const [colors, setColors] = useState<Color[]>(initialColors);
  const [rarities, setRarities] = useState<Rarity[]>([]);
  return (
    <CardFilterSheet
      colors={colors}
      rarities={rarities}
      onColorsChange={setColors}
      onRaritiesChange={setRarities}
      onReset={() => {
        setColors([]);
        setRarities([]);
      }}
      resultCount={128}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardFilterSheet',
  component: CardFilterSheet,
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    viewport: { defaultViewport: 'mobile1' },
  },
  // Defaults so the stateful-wrapper stories (render only) satisfy the required-args type;
  // those stories ignore these and drive the sheet through ControlledSheet.
  args: {
    colors: [],
    rarities: [],
    onColorsChange: () => {},
    onRaritiesChange: () => {},
    onReset: () => {},
    resultCount: 0,
  },
} satisfies Meta<typeof CardFilterSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <ControlledSheet /> };

export const WithActiveFilters: Story = {
  render: () => <ControlledSheet initialColors={['U', 'R']} />,
};

export const Interaction: Story = {
  render: () => <ControlledSheet />,
  // Opening moves focus into the sheet; Escape closes it and returns focus to the
  // trigger; the sheet is a labelled dialog.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole('button', { name: 'Filters' });

    await userEvent.click(trigger);
    const dialog = await body.findByRole('dialog');
    await expect(dialog).toHaveAccessibleName('Filters');
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
