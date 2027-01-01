import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Color, Format } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import { StoryFilterPanel } from './card-filter-panel.fixture';
import type { CardFilters } from './card-filters.types';
import { CardFilterDrawer } from './CardFilterDrawer';
import { CardFiltersTrigger } from './CardFiltersTrigger';
import { withCardsApi } from './connected/with-cards-api.fixture';

/**
 * Stateful host: the drawer is a shell, so the story fills its slots with the presentational
 * parts and one local filter state, as the page does with the connected ones.
 */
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
    <StoryFilterPanel
      filters={filters}
      onFiltersChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
      onReset={() => setFilters({ colors: [], identity: [], rarities: [], sets: [] })}
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardFilterDrawer',
  component: CardFilterDrawer,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    trigger: <CardFiltersTrigger activeCount={0} wide />,
    status: null,
    footer: null,
    children: null,
    wide: true,
  },
  // The edition symbols fetch their own drawing: a query cache and a stub API client.
  decorators: [withCardsApi],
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

export const ResetInsideTheDrawer: Story = {
  render: () => <Controlled initialColors={['U', 'R']} />,
  // The parts in the slots work together through the host's state: Reset clears the filters, the
  // trigger's count follows, and focus stays inside the drawer, on the confirm button.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(canvas.getByRole('button', { name: /filters, 2 active filters/i }));
    const dialog = await body.findByRole('dialog');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(within(dialog).queryByRole('button', { name: 'Reset' })).toBeNull());
    await expect(within(dialog).getByRole('button', { name: /128/ })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await expect(canvas.getByRole('button', { name: 'Filters' })).toBeInTheDocument();
  },
};
