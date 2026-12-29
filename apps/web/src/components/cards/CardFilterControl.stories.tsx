import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { noop } from '@decksmith/utils';

import '../../i18n';
import type { CardFilterCriterion } from './card-filter-criterion.types';
import type { CardFilters } from './card-filters.types';
import { CardFilterControl } from './CardFilterControl';

const SETS = [
  { code: 'fdn', name: 'Foundations' },
  { code: 'cmm', name: 'Commander Masters' },
];

const KEYWORDS = ['Flying', 'Trample', 'Haste'];

/** Stateful host: one criterion's control, reflecting its own changes. */
function Controlled({
  criterion,
  wide = true,
}: {
  criterion: CardFilterCriterion;
  wide?: boolean;
}) {
  const [filters, setFilters] = useState<CardFilters>({
    colors: [],
    identity: [],
    rarities: ['rare'],
    sets: [],
  });
  return (
    <CardFilterControl
      criterion={criterion}
      filters={filters}
      onFiltersChange={setFilters}
      sets={SETS}
      keywords={KEYWORDS}
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardFilterControl',
  component: CardFilterControl,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    criterion: 'rarity',
    filters: { colors: [], identity: [], rarities: [], sets: [] },
    onFiltersChange: noop,
    sets: SETS,
    keywords: KEYWORDS,
    wide: true,
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardFilterControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled criterion="rarity" /> };

/**
 * One criterion alone, the unit a filter chip's editor shows: the colour toggles drive the
 * selection by pointer and keyboard, and nothing else of the panel is rendered.
 */
export const Color: Story = {
  render: () => <Controlled criterion="color" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const blue = canvas.getByRole('button', { name: /blue/i });
    await userEvent.click(blue);
    await expect(blue).toHaveAttribute('aria-pressed', 'true');
    blue.focus();
    await userEvent.keyboard(' ');
    await expect(blue).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.queryByText(/rarity/i)).not.toBeInTheDocument();
  },
};

/** Each criterion renders its own control. */
export const EveryCriterion: Story = {
  render: () => (
    <div className="grid gap-6">
      {(
        [
          'color',
          'identity',
          'mana',
          'rarity',
          'format',
          'edition',
          'finish',
          'cardType',
          'oracle',
          'keyword',
        ] as const
      ).map((criterion) => (
        <Controlled key={criterion} criterion={criterion} />
      ))}
    </div>
  ),
};
