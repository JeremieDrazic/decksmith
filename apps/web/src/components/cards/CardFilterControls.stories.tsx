import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import '../../i18n';
import type { CardFilters } from './card-filters.types';
import { CardFilterControls } from './CardFilterControls';
import { SAMPLE_CARD_SETS } from './card-sets.fixture';
import { withCardsApi } from './connected/with-cards-api.fixture';

const SETS = SAMPLE_CARD_SETS.slice(0, 2);

const KEYWORDS = ['Flying', 'Trample', 'Haste'];

/** Stateful host so the toggles and the rarity picker reflect the selection. */
function Controlled({ wide = true }: { wide?: boolean }) {
  const [filters, setFilters] = useState<CardFilters>({
    colors: [],
    identity: [],
    rarities: [],
    sets: [],
  });
  return (
    <CardFilterControls
      filters={filters}
      onFiltersChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
      sets={SETS}
      keywords={KEYWORDS}
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardFilterControls',
  component: CardFilterControls,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    filters: { colors: [], identity: [], rarities: [], sets: [] },
    onFiltersChange: () => {},
    sets: SETS,
    keywords: KEYWORDS,
    wide: true,
  },
  // The edition symbols fetch their own drawing: a query cache and a stub API client.
  decorators: [
    withCardsApi,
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

/** Narrow viewports: the rarity picker becomes a toggle group inside the panel. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled wide={false} />,
};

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

    // Rarity is a multiple Select on wide viewports (the Storybook browser default).
    // The panel's visible "Rarity" heading names the combobox, and the value joins it, so
    // the accessible name carries the selection.
    const rarity = canvas.getByRole('combobox', { name: /rarity/i });
    // Exact names prove the labelId path: the visible "Rarity" heading + the live value,
    // so a regression that drops the labelId wiring (name sourced elsewhere) fails here.
    await expect(rarity).toHaveAccessibleName('Rarity All rarities');
    await userEvent.click(rarity);
    await userEvent.click(await body.findByRole('option', { name: 'Mythic' }));
    await waitFor(() => expect(rarity).toHaveAccessibleName('Rarity Mythic'));
  },
};
