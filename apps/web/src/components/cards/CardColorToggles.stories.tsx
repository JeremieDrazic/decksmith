import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import type { Color } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import { CardColorToggles } from './CardColorToggles';

/** Stateful host so the toggles reflect the current selection. */
function Controlled({ initial = [] }: { initial?: Color[] }) {
  const [colors, setColors] = useState<Color[]>(initial);
  return <CardColorToggles colors={colors} onColorsChange={setColors} />;
}

const meta = {
  title: 'Components/Cards/CardColorToggles',
  component: CardColorToggles,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { colors: [], onColorsChange: () => {} },
} satisfies Meta<typeof CardColorToggles>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

export const Selected: Story = { render: () => <Controlled initial={['W', 'U']} /> };

export const Interaction: Story = {
  render: () => <Controlled />,
  // A colour toggles by pointer and by keyboard, and `aria-pressed` follows — the
  // accessible state, not a visual class.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const white = canvas.getByRole('button', { name: 'White' });
    await expect(white).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(white);
    await expect(white).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(white);
    await expect(white).toHaveAttribute('aria-pressed', 'false');

    const red = canvas.getByRole('button', { name: 'Red' });
    red.focus();
    await userEvent.keyboard(' ');
    await expect(red).toHaveAttribute('aria-pressed', 'true');
  },
};
