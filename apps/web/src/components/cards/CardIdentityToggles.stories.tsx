import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import type { Color } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import { CardIdentityToggles } from './CardIdentityToggles';

/** Stateful host so the toggles reflect the current selection (incl. the `C` exclusivity). */
function Controlled({ initial = [] }: { initial?: Color[] }) {
  const [identity, setIdentity] = useState<Color[]>(initial);
  return <CardIdentityToggles identity={identity} onIdentityChange={setIdentity} />;
}

const meta = {
  title: 'Components/Cards/CardIdentityToggles',
  component: CardIdentityToggles,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { identity: [], onIdentityChange: () => {} },
} satisfies Meta<typeof CardIdentityToggles>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

export const Selected: Story = { render: () => <Controlled initial={['R', 'G']} /> };

/** Narrow viewports: the same toggles, sized up for the touch target. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled />,
};

export const Interaction: Story = {
  render: () => <Controlled />,
  // Identity is multi-select by pointer and keyboard; `aria-pressed` follows. Colourless
  // (`C`) is exclusive: selecting it clears the colours, and selecting a colour clears it.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const white = canvas.getByRole('button', { name: 'Identity · White' });
    const blue = canvas.getByRole('button', { name: 'Identity · Blue' });
    const red = canvas.getByRole('button', { name: 'Identity · Red' });
    const colorless = canvas.getByRole('button', { name: 'Identity · Colourless' });

    // Multi-select: White and Blue can both be pressed.
    await userEvent.click(white);
    await userEvent.click(blue);
    await expect(white).toHaveAttribute('aria-pressed', 'true');
    await expect(blue).toHaveAttribute('aria-pressed', 'true');

    // Colourless is exclusive: it clears the colours.
    await userEvent.click(colorless);
    await expect(colorless).toHaveAttribute('aria-pressed', 'true');
    await expect(white).toHaveAttribute('aria-pressed', 'false');
    await expect(blue).toHaveAttribute('aria-pressed', 'false');

    // Keyboard: pressing a colour clears colourless again.
    red.focus();
    await userEvent.keyboard(' ');
    await expect(red).toHaveAttribute('aria-pressed', 'true');
    await expect(colorless).toHaveAttribute('aria-pressed', 'false');
  },
};
