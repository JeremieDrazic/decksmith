import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import '../../i18n';
import { CardTile } from './CardTile';
import { SAMPLE_CARDS } from './card-sample.fixture';

const meta = {
  title: 'Components/Cards/CardTile',
  component: CardTile,
  parameters: { layout: 'padded', controls: { disable: true } },
  decorators: [
    (Story) => (
      <ul className="grid max-w-5xl grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-6">
        <Story />
      </ul>
    ),
  ],
} satisfies Meta<typeof CardTile>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Any rarity badge's accessible name — used to assert a badge's presence or absence. */
const RARITY_NAME = /^(Common|Uncommon|Rare|Mythic|Special|Bonus)$/;

export const Playground: Story = {
  args: { result: SAMPLE_CARDS.bolt },
  // Non-interactive: assert the accessible result — the card name, the rarity badge's
  // role and name (what a screen reader announces: "Common, image"), and the decorative
  // image's empty alt (the name labels the cell, so it leaks no name to AT).
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Lightning Bolt')).toBeInTheDocument();
    await expect(canvas.getByRole('img', { name: 'Common' })).toBeInTheDocument();
    await expect(canvas.queryByRole('img', { name: /bolt/i })).toBeNull();
    const img = canvasElement.querySelector('img');
    if (img === null) {
      throw new Error('expected an image');
    }
    await expect(img).toHaveAttribute('alt', '');
  },
};

export const Multicolour: Story = { args: { result: SAMPLE_CARDS.niv } };

export const UnknownPrice: Story = {
  args: { result: SAMPLE_CARDS.sol },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Uncommon' })).toBeInTheDocument();
    await expect(canvas.getByText('Price unknown')).toBeInTheDocument();
  },
};

export const MissingImageAndLongName: Story = {
  args: { result: SAMPLE_CARDS.jodah },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('img')).toBeNull();
    await expect(canvas.getByText('Image unavailable')).toBeInTheDocument();
    await expect(canvas.getByText(/^Jodah, the Unifier/)).toBeInTheDocument();
  },
};

export const WithoutPrint: Story = {
  args: { result: { ...SAMPLE_CARDS.bolt, print: null } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Lightning Bolt')).toBeInTheDocument();
    // No displayed print → the whole print-meta row is gone: no rarity badge of any
    // rarity, and neither a price nor the unknown-price fallback.
    await expect(canvas.queryByRole('img', { name: RARITY_NAME })).toBeNull();
    await expect(canvas.queryByText('Price unknown')).toBeNull();
  },
};
