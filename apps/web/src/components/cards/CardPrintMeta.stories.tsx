import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import type { CardSearchPrint } from '@decksmith/schema/card/card';

import '../../i18n';
import { CardPrintMeta } from './CardPrintMeta';

const PRINT: CardSearchPrint = {
  id: '00000000-0000-0000-0000-000000000001',
  setCode: 'neo',
  setName: 'Kamigawa: Neon Dynasty',
  collectorNumber: '162',
  rarity: 'mythic',
  eur: '4.50',
};

const meta = {
  title: 'Components/Cards/CardPrintMeta',
  component: CardPrintMeta,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { print: PRINT, priceSize: 'sm' },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardPrintMeta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The dense gallery tile uses the smaller price size. */
export const GalleryTileSize: Story = { args: { priceSize: 'xs' } };

/** Null price → an accessible dash, never a fabricated amount. */
export const UnknownPrice: Story = {
  args: { print: { ...PRINT, eur: null } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The visible dash is decorative (aria-hidden); the state is announced by the sr-only text.
    await expect(canvas.getByText('Price unknown')).toBeInTheDocument();
    await expect(canvas.getByText('—')).toHaveAttribute('aria-hidden', 'true');
  },
};

/** Set name not yet backfilled → only the set code shows (no hover title / sr-only name). */
export const NoSetName: Story = {
  args: { print: { ...PRINT, setName: null } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // No parenthesised full name is exposed when the set name is absent.
    await expect(canvas.queryByText('(Kamigawa: Neon Dynasty)')).toBeNull();
  },
};

/** A long set name truncates (the row keeps the price visible). */
export const LongSetName: Story = {
  args: { print: { ...PRINT, setName: 'The Lost Caverns of Ixalan Commander Precon Edition' } },
};

export const Interaction: Story = {
  // Static presentation: assert the accessible output — the rarity badge's name, the
  // edition (set code + full set name on hover and for screen readers), and the
  // locale-formatted price amount. Leaf nodes so each query is unambiguous.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText('Mythic')).toBeInTheDocument();
    await expect(canvas.getByText('(Kamigawa: Neon Dynasty)')).toBeInTheDocument();
    await expect(canvas.getByTitle('Kamigawa: Neon Dynasty')).toBeInTheDocument();
    await expect(canvas.getByText('€4.50')).toBeInTheDocument();
  },
};
