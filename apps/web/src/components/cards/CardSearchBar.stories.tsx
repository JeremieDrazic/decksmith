import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { noop } from '@decksmith/utils';

import '../../i18n';
import { ActiveFilterChips } from './ActiveFilterChips';
import { StoryFilterPanel } from './card-filter-panel.fixture';
import type { CardFilters } from './card-filters.types';
import { CardQuickFilters } from './CardQuickFilters';
import { CardSearchBar } from './CardSearchBar';
import { SAMPLE_CARD_SETS } from './card-sets.fixture';
import { withCardsApi } from './connected/with-cards-api.fixture';

const SETS = SAMPLE_CARD_SETS.slice(0, 2);

const KEYWORDS = ['Flying', 'Trample', 'Haste'];

/** Stateful host so search, colours and rarity drive the field as on the real page. */
function Controlled({
  wide = true,
  initial = { colors: [], identity: [], rarities: [], sets: [] },
}: {
  wide?: boolean;
  initial?: CardFilters;
}) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<CardFilters>(initial);
  const patch = (next: Partial<CardFilters>) => setFilters((prev) => ({ ...prev, ...next }));
  const reset = () => setFilters({ colors: [], identity: [], rarities: [], sets: [] });
  return (
    <CardSearchBar
      query={query}
      onSearch={setQuery}
      quickFilters={
        <CardQuickFilters
          colors={filters.colors}
          rarities={filters.rarities}
          onFiltersChange={patch}
        />
      }
      filterPanel={
        <StoryFilterPanel filters={filters} onFiltersChange={patch} onReset={reset} wide={wide} />
      }
      chips={
        <ActiveFilterChips
          filters={filters}
          onFiltersChange={patch}
          onReset={reset}
          onEmptied={noop}
          sets={SETS}
          keywords={KEYWORDS}
          wide={wide}
        />
      }
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardSearchBar',
  component: CardSearchBar,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    query: '',
    onSearch: () => {},
    quickFilters: null,
    filterPanel: null,
    chips: null,
    wide: true,
  },
  // The edition symbols fetch their own drawing: a query cache and a stub API client.
  decorators: [
    withCardsApi,
    (Story) => (
      <div className="w-[56rem] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardSearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

/** Typing shows the clear button inside the row: the bar keeps its height (no layout jump). */
export const TypingKeepsHeight: Story = {
  render: () => <Controlled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvasElement.querySelector('[role="search"] > div');
    const before = bar?.getBoundingClientRect().height;
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search cards' }), 'bolt');
    await expect(canvas.getByRole('button', { name: 'Clear search' })).toBeVisible();
    await expect(bar?.getBoundingClientRect().height).toBe(before);
  },
};

/** Active filters as chips under the search row, aligned with it. */
export const WithActiveFilters: Story = {
  render: () => (
    <Controlled
      initial={{
        colors: ['R'],
        identity: [],
        rarities: ['rare'],
        sets: [],
        cardType: ['Ephemeral'],
        keywords: ['Trample'],
      }}
    />
  ),
};

export const Mobile: Story = {
  render: () => <Controlled wide={false} />,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  decorators: [
    (Story) => (
      <div className="w-full">
        <Story />
      </div>
    ),
  ],
};

/**
 * On a phone the active filters show too, as 44px chips on one row that scrolls sideways (they
 * never wrap and push the results down); a tap opens the chip's editor in a bottom sheet.
 */
export const MobileWithActiveFilters: Story = {
  render: () => (
    <Controlled
      wide={false}
      initial={{
        colors: ['R', 'G'],
        identity: [],
        rarities: ['rare', 'mythic'],
        sets: [],
        keywords: ['Trample'],
      }}
    />
  ),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  decorators: [
    (Story) => (
      <div className="w-full">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const row = canvas.getByRole('group', { name: '5 active filters' });
    // One row, scrolling sideways: every chip is on the first chip's line.
    await expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    const tops = new Set(
      [...row.querySelectorAll('[data-slot=filter-chip]')].map((chip) =>
        Math.round(chip.getBoundingClientRect().top)
      )
    );
    await expect(tops.size).toBe(1);
    const red = canvas.getByRole('button', { name: 'Edit Color: Red' });
    await expect(red.getBoundingClientRect().height).toBe(44);
    await userEvent.click(red);
    const sheet = await body.findByRole('dialog', { name: 'Edit Color' });
    await expect(sheet).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(red).toHaveFocus());
  },
};

export const Interaction: Story = {
  render: () => <Controlled />,
  // The controls sit in a `role="search"` landmark named distinctly from the field, and
  // the desktop colours popover toggles a colour, which surfaces as a removable chip.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const search = canvas.getByRole('search', { name: 'Card search' });
    await expect(within(search).getByRole('searchbox', { name: 'Search cards' })).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Colours' }));
    await userEvent.click(await body.findByRole('button', { name: 'White' }));

    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Remove Color: White filter' })).toBeInTheDocument()
    );
    // The colours trigger now carries the selection in its accessible name.
    await expect(canvas.getByRole('button', { name: /colours, 1 selected/i })).toBeInTheDocument();
  },
};
