import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { noop } from '@decksmith/utils';

import '../../i18n';
import type { CardFilterCriterion } from './card-filter-criterion.types';
import type { CardFilters } from './card-filters.types';
import { CardFilterControl } from './CardFilterControl';
import { SAMPLE_CARD_SETS } from './card-sets.fixture';
import { withCardsApi } from './connected/with-cards-api.fixture';

const SETS = SAMPLE_CARD_SETS.slice(0, 2);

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
      onFiltersChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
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
  // The edition symbols fetch their own drawing: a query cache and a stub API client.
  decorators: [
    withCardsApi,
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

/**
 * The finish toggles are a group (pressed buttons, not a toolbar) named by the field's visible
 * legend through `aria-labelledby`, the one naming rule of every toggle field (#204).
 */
export const Finish: Story = {
  render: () => <Controlled criterion="finish" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('toolbar')).not.toBeInTheDocument();
    // The fieldset is a group named by its legend too; the toggle group is the inner one.
    const group = canvas
      .getAllByRole('group', { name: 'Finish' })
      .find((el) => el.matches('[data-slot=toggle-group]'));
    if (!group) throw new Error('No finish toggle group');
    const legend = canvas.getByText('Finish', { selector: 'legend, [data-slot=field-legend]' });
    await expect(group).toHaveAttribute('aria-labelledby', legend.id);
    await expect(group).not.toHaveAttribute('aria-label');
    const foil = within(group).getByRole('button', { name: 'Foil' });
    await userEvent.click(foil);
    await expect(foil).toHaveAttribute('aria-pressed', 'true');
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
