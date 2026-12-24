import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { ActiveFilterChips } from './ActiveFilterChips';
import type { CardFilters } from './card-filters.types';

const meta = {
  title: 'Components/Cards/ActiveFilterChips',
  component: ActiveFilterChips,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    filters: { colors: ['U', 'R'], identity: [], rarity: 'mythic', sets: [] },
    onFiltersChange: fn(),
    onReset: fn(),
  },
} satisfies Meta<typeof ActiveFilterChips>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ColoursOnly: Story = {
  args: { filters: { colors: ['U', 'R'], identity: [], rarity: '', sets: [] } },
};

export const Empty: Story = {
  args: { filters: { colors: [], identity: [], rarity: '', sets: [] } },
  // No active filter → the whole group is absent (nothing to dismiss or label).
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('group')).toBeNull();
  },
};

export const Interaction: Story = {
  // The group carries its accessible name (the pluralised active-filter count), and each
  // chip's dismiss emits the next filter state with only that dimension cleared; reset
  // calls its own handler. (Focus survival on a real removal is proven by FocusAfterRemoval,
  // which actually unmounts the chip; here the mock leaves the filters prop unchanged, so
  // every chip stays present between clicks.)
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // Two colours + a rarity → "3 active filters".
    await expect(canvas.getByRole('group', { name: '3 active filters' })).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Blue filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      colors: ['R'],
      identity: [],
      rarity: 'mythic',
      sets: [],
    });

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Mythic filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      colors: ['U', 'R'],
      identity: [],
      rarity: '',
      sets: [],
    });

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(args.onReset).toHaveBeenCalledOnce();
  },
};

export const WithIdentity: Story = {
  args: { filters: { colors: [], identity: ['R', 'G'], rarity: '', sets: [] } },
  // Colour identity shows one chip ("Color identity · Red, Green"), counts as a single
  // filter (not one per colour), and its dismiss clears the whole identity.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('Color identity · Red, Green')).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Color identity · Red, Green filter' })
    );
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      colors: [],
      identity: [],
      rarity: '',
      sets: [],
    });
  },
};

export const WithManaValue: Story = {
  args: { filters: { colors: [], identity: [], rarity: '', cmcMin: 4, sets: [] } },
  // A mana-value filter shows its own "Mana ≥ 4" chip, counts toward the group label, and
  // its dismiss clears both bounds.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('Mana at least 4')).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Mana at least 4 filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      colors: [],
      identity: [],
      rarity: '',
      cmcMin: undefined,
      cmcMax: undefined,
      sets: [],
    });
  },
};

export const WithFormat: Story = {
  args: { filters: { colors: [], identity: [], rarity: '', format: 'commander', sets: [] } },
  // A format filter shows its own "Commander" chip, counts toward the group label, and its
  // dismiss clears the format.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('Commander')).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Commander filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      colors: [],
      identity: [],
      rarity: '',
      format: undefined,
      sets: [],
    });
  },
};

export const WithSets: Story = {
  args: { filters: { colors: [], identity: [], rarity: '', sets: ['fdn', 'cmm'] } },
  // Each selected edition is its own chip (uppercased code); both count toward the group
  // label, and a dismiss removes just that one, leaving the other.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '2 active filters' })).toBeInTheDocument();
    await expect(canvas.getByText('FDN')).toBeInTheDocument();
    await expect(canvas.getByText('CMM')).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Remove FDN filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      colors: [],
      identity: [],
      rarity: '',
      sets: ['cmm'],
    });
  },
};

export const WithFinish: Story = {
  args: { filters: { colors: [], identity: [], rarity: '', finish: 'foil', sets: [] } },
  // A finish filter shows its translated label (not a code), counts toward the group
  // label, and its dismiss clears the finish.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('Foil')).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Foil filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      colors: [],
      identity: [],
      rarity: '',
      finish: undefined,
      sets: [],
    });
  },
};

export const WithCardType: Story = {
  args: {
    filters: {
      colors: [],
      identity: [],
      rarity: '',
      cardType: ['Creature', 'Legendary'],
      sets: [],
    },
  },
  // Card type shows one chip listing its terms verbatim, counts as a single filter, and
  // its dismiss clears every term at once.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('Card type · Creature, Legendary')).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Card type · Creature, Legendary filter' })
    );
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      colors: [],
      identity: [],
      rarity: '',
      cardType: [],
      sets: [],
    });
  },
};

export const WithOracle: Story = {
  args: {
    filters: { colors: [], identity: [], rarity: '', oracle: 'draw a card', sets: [] },
  },
  // Oracle text is one free-text substring: one chip showing it verbatim, counting as a
  // single filter, and its dismiss clears it.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('Oracle text · draw a card')).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Oracle text · draw a card filter' })
    );
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      colors: [],
      identity: [],
      rarity: '',
      oracle: undefined,
      sets: [],
    });
  },
};

export const FocusAfterRemoval: Story = {
  // A stateful host so a dismiss actually unmounts the chip — the real WCAG 2.4.3 case:
  // when the button disappears, focus must land on the group, not the document body.
  render: function Render() {
    const [filters, setFilters] = useState<CardFilters>({
      colors: ['U', 'R'],
      identity: [],
      rarity: 'mythic',
      sets: [],
    });
    return (
      <ActiveFilterChips
        filters={filters}
        onFiltersChange={setFilters}
        onReset={() => setFilters({ colors: [], identity: [], rarity: '', sets: [] })}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('group');

    // The first dismiss is reachable by Tab (not only by a programmatic focus).
    await userEvent.tab();
    const removeBlue = canvas.getByRole('button', { name: 'Remove Blue filter' });
    await expect(removeBlue).toHaveFocus();

    // Activating it by keyboard really removes the chip, and focus survives on the group.
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('button', { name: 'Remove Blue filter' })).toBeNull();
    await expect(group).toHaveFocus();
    await expect(document.body).not.toHaveFocus();

    // And again from the group to the next remaining chip.
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Remove Red filter' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('button', { name: 'Remove Red filter' })).toBeNull();
    await expect(group).toHaveFocus();
  },
};
