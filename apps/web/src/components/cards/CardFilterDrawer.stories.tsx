import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Color, Format } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import type { CardFilters } from './card-filters.types';
import { CardFilterDrawer } from './CardFilterDrawer';
import { SAMPLE_CARD_SETS } from './card-sets.fixture';

const SETS = SAMPLE_CARD_SETS.slice(0, 2);

const KEYWORDS = ['Flying', 'Trample', 'Haste'];

/** Stateful host so the drawer's filters toggle live, as on the real page. */
function Controlled({
  initialColors = [],
  initialCmc,
  initialFormat,
  wide = true,
}: {
  initialColors?: Color[];
  initialCmc?: number;
  initialFormat?: Format[];
  wide?: boolean;
}) {
  const [filters, setFilters] = useState<CardFilters>({
    colors: initialColors,
    identity: [],
    rarities: [],
    sets: [],
    cmcMin: initialCmc,
    cmcMax: initialCmc,
    formats: initialFormat,
  });
  return (
    <CardFilterDrawer
      filters={filters}
      onFiltersChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
      onReset={() => setFilters({ colors: [], identity: [], rarities: [], sets: [] })}
      resultCount={128}
      sets={SETS}
      keywords={KEYWORDS}
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardFilterDrawer',
  component: CardFilterDrawer,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    filters: { colors: [], identity: [], rarities: [], sets: [] },
    onFiltersChange: () => {},
    onReset: () => {},
    resultCount: 0,
    sets: SETS,
    keywords: KEYWORDS,
    wide: true,
  },
} satisfies Meta<typeof CardFilterDrawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

export const WithActiveFilters: Story = {
  render: () => <Controlled initialColors={['U', 'R']} />,
  // The active count lives in the trigger's accessible name, so AT announces it directly
  // rather than from the (aria-hidden) count badge.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: /filters, 2 active filters/i })
    ).toBeInTheDocument();
  },
};

export const WithManaFilter: Story = {
  render: () => <Controlled initialColors={['U']} initialCmc={3} />,
  // A colour + a mana-value filter → the trigger's accessible name counts both.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: /filters, 2 active filters/i })
    ).toBeInTheDocument();
  },
};

export const WithFormatFilter: Story = {
  render: () => <Controlled initialColors={['U']} initialFormat={['commander']} />,
  // A colour + a format filter → the trigger's accessible name counts both.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: /filters, 2 active filters/i })
    ).toBeInTheDocument();
  },
};

export const Mobile: Story = {
  render: () => <Controlled wide={false} initialColors={['U', 'R']} />,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  // At phone width the trigger is icon + badge only (the "Filters" label is sr-only), so
  // the aria-label is its sole accessible name — assert the active count still reads there.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: /filters, 2 active filters/i })
    ).toBeInTheDocument();
  },
};

export const Interaction: Story = {
  render: () => <Controlled />,
  // Opening moves focus into the drawer; Escape closes it and returns focus to the
  // trigger; the drawer is a labelled dialog.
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
