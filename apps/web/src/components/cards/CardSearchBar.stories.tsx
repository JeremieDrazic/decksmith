import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import '../../i18n';
import type { CardFilters } from './card-filters.types';
import { CardSearchBar } from './CardSearchBar';

const SETS = [
  { code: 'fdn', name: 'Foundations' },
  { code: 'cmm', name: 'Commander Masters' },
];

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
  return (
    <CardSearchBar
      query={query}
      onSearch={setQuery}
      filters={filters}
      onFiltersChange={setFilters}
      onReset={() => setFilters({ colors: [], identity: [], rarities: [], sets: [] })}
      onEmptied={() => {}}
      resultCount={128}
      sets={SETS}
      keywords={KEYWORDS}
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
    filters: { colors: [], identity: [], rarities: [], sets: [] },
    onFiltersChange: () => {},
    onReset: () => {},
    onEmptied: () => {},
    resultCount: 0,
    sets: SETS,
    keywords: KEYWORDS,
    wide: true,
  },
  decorators: [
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
