import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import '../../i18n';
import { ActiveFilterChips } from './ActiveFilterChips';
import type { CardFilters } from './card-filters.types';
import { SAMPLE_CARD_SETS } from './card-sets.fixture';
import { withCardsApi } from './connected/with-cards-api.fixture';

const SETS = SAMPLE_CARD_SETS.slice(0, 2);
const KEYWORDS = ['Flying', 'Trample', 'Haste'];

const meta = {
  title: 'Components/Cards/ActiveFilterChips',
  component: ActiveFilterChips,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    filters: { colors: ['U', 'R'], identity: [], rarities: ['mythic'], sets: [] },
    onFiltersChange: fn(),
    onReset: fn(),
    onEmptied: fn(),
    sets: SETS,
    keywords: KEYWORDS,
    wide: true,
  },
  // The edition symbols fetch their own drawing: a query cache and a stub API client.
  decorators: [withCardsApi],
} satisfies Meta<typeof ActiveFilterChips>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ColoursOnly: Story = {
  args: { filters: { colors: ['U', 'R'], identity: [], rarities: [], sets: [] } },
};

export const Empty: Story = {
  args: { filters: { colors: [], identity: [], rarities: [], sets: [] } },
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

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Color: Blue filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({ colors: ['R'] });

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Rarity: Mythic filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({ rarities: [] });

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(args.onReset).toHaveBeenCalledOnce();
  },
};

/**
 * Each chip reads `Criterion: Value`; pressing it opens that criterion's editor anchored to the
 * chip — the same control as in the Filters panel — which edits the filters live. Escape closes
 * it and focus returns to the chip.
 */
export const EditsInPlace: Story = {
  render: function Render(args) {
    const [filters, setFilters] = useState<CardFilters>(args.filters);
    return (
      <ActiveFilterChips
        {...args}
        filters={filters}
        onFiltersChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const blue = canvas.getByRole('button', { name: 'Edit Color: Blue' });
    await expect(blue).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.click(blue);
    const editor = await page.findByRole('dialog', { name: 'Edit Color' });
    // The panel's colour toggles, with the current selection.
    const green = await within(editor).findByRole('button', { name: /green/i });
    await expect(green).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(green);
    await expect(green).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: 'Edit Color: Green' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(blue).toHaveFocus();
  },
};

/**
 * Unticking a chip's own value inside its editor removes the chip and its editor; focus lands on
 * the group, never on the page (WCAG 2.4.3).
 */
export const EditorRemovesItsChip: Story = {
  render: EditsInPlace.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Color: Blue' }));
    const editor = await page.findByRole('dialog', { name: 'Edit Color' });
    await userEvent.click(await within(editor).findByRole('button', { name: /blue/i }));
    await waitFor(() => expect(page.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(canvas.queryByRole('button', { name: 'Edit Color: Blue' })).toBeNull();
    await waitFor(() => expect(canvas.getByRole('group', { name: /active filter/ })).toHaveFocus());
  },
};

/**
 * A criterion shown as one chip (Oracle text) keeps its editor open while its value is typed:
 * the chip is keyed on the criterion, so an edit does not remount it.
 */
export const EditorKeepsTyping: Story = {
  args: { filters: { colors: [], identity: [], rarities: [], oracle: 'draw', sets: [] } },
  render: EditsInPlace.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Oracle text: draw' }));
    const editor = await page.findByRole('dialog', { name: 'Edit Oracle text' });
    const field = within(editor).getByRole('searchbox', { name: 'Oracle text' });
    await userEvent.click(field);
    await userEvent.keyboard(' a card');
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Edit Oracle text: draw a card' })).toBeVisible()
    );
    await expect(page.getByRole('dialog', { name: 'Edit Oracle text' })).toBeVisible();
    await expect(field).toHaveFocus();
  },
};

export const WithIdentity: Story = {
  args: { filters: { colors: [], identity: ['R', 'G'], rarities: [], sets: [] } },
  // Colour identity shows one chip ("Color identity: Red, Green"), counts as a single
  // filter (not one per colour), and its dismiss clears the whole identity.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('Red, Green')).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Color identity: Red, Green filter' })
    );
    await expect(args.onFiltersChange).toHaveBeenCalledWith({ identity: [] });
  },
};

export const WithManaValue: Story = {
  args: { filters: { colors: [], identity: [], rarities: [], cmcMin: 4, sets: [] } },
  // A mana-value filter shows its own "Mana ≥ 4" chip, counts toward the group label, and
  // its dismiss clears both bounds.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('At least 4')).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Mana value: At least 4 filter' })
    );
    await expect(args.onFiltersChange).toHaveBeenCalledWith({
      cmcMin: undefined,
      cmcMax: undefined,
    });
  },
};

export const WithFormat: Story = {
  args: {
    filters: { colors: [], identity: [], rarities: [], formats: ['commander', 'modern'], sets: [] },
  },
  // Each format is its own chip ("Commander", "Modern"), counted in the group label; a dismiss
  // removes just that format.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '2 active filters' })).toBeInTheDocument();
    await expect(canvas.getByText('Commander')).toBeInTheDocument();
    await expect(canvas.getByText('Modern')).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Playable in: Commander filter' })
    );
    await expect(args.onFiltersChange).toHaveBeenCalledWith({ formats: ['modern'] });
  },
};

export const WithSets: Story = {
  args: { filters: { colors: [], identity: [], rarities: [], sets: ['fdn', 'cmm'] } },
  // Each selected edition is its own chip (its symbol, then its uppercased code); both count
  // toward the group label, and a dismiss removes just that one, leaving the other.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '2 active filters' })).toBeInTheDocument();
    await expect(canvas.getByText('FDN')).toBeInTheDocument();
    await expect(canvas.getByText('CMM')).toBeInTheDocument();
    // Each chip leads with its edition's symbol, drawn once fetched.
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('[data-slot=set-symbol] path')).toHaveLength(2)
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Edition: FDN filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({ sets: ['cmm'] });
  },
};

/** An edition whose symbol cannot be fetched keeps its chip, with its code once and no symbol. */
export const WithEditionWhoseSymbolFails: Story = {
  args: {
    filters: { colors: [], identity: [], rarities: [], sets: ['nodraw'] },
    sets: [
      {
        code: 'nodraw',
        name: 'No drawing',
        setType: 'expansion',
        parentCode: null,
        releasedAt: '2024-01-01',
        symbolVersion: '000000000000',
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvasElement.querySelector('[data-slot=set-symbol]')).toBeNull());
    await expect(canvas.getAllByText('NODRAW')).toHaveLength(1);
    await expect(
      canvas.getByRole('button', { name: 'Remove Edition: NODRAW filter' })
    ).toBeInTheDocument();
  },
};

const EVERY_RARITY = ['common', 'uncommon', 'rare', 'mythic', 'special', 'bonus'] as const;

export const WithEveryRarity: Story = {
  args: {
    filters: { colors: [], identity: [], rarities: [...EVERY_RARITY], sets: [] },
  },
  // Each of the six rarities is written out ("Rarity: Mythic"), with one gem in its colour before
  // the criterion. The colour adds to the name and never stands for it: no second gem by the value.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '6 active filters' })).toBeInTheDocument();
    for (const name of ['Common', 'Uncommon', 'Rare', 'Mythic', 'Special', 'Bonus']) {
      const chip = canvas.getByRole('button', { name: `Edit Rarity: ${name}` });
      await expect(within(chip).getByText(name)).toBeVisible();
      await expect(chip.querySelectorAll('svg')).toHaveLength(1);
    }
  },
};

export const WithFinish: Story = {
  args: {
    filters: { colors: [], identity: [], rarities: [], finishes: ['foil', 'etched'], sets: [] },
  },
  // Each finish is its own chip with its translated label (not a code), counted in the group
  // label; a dismiss removes just that finish.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '2 active filters' })).toBeInTheDocument();
    await expect(canvas.getByText('Foil')).toBeInTheDocument();
    await expect(canvas.getByText('Etched')).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Finish: Foil filter' }));
    await expect(args.onFiltersChange).toHaveBeenCalledWith({ finishes: ['etched'] });
  },
};

export const WithCardType: Story = {
  args: {
    filters: {
      colors: [],
      identity: [],
      rarities: [],
      cardType: ['Creature', 'Legendary'],
      sets: [],
    },
  },
  // Card type shows one chip listing its terms verbatim, counts as a single filter, and
  // its dismiss clears every term at once. From two terms its criterion names how they combine:
  // All by default.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('Creature, Legendary')).toBeInTheDocument();
    await expect(canvas.getByText('Card type (all):')).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Card type (all): Creature, Legendary filter' })
    );
    await expect(args.onFiltersChange).toHaveBeenCalledWith({ cardType: [] });
  },
};

export const WithOracle: Story = {
  args: {
    filters: { colors: [], identity: [], rarities: [], oracle: 'draw a card', sets: [] },
  },
  // Oracle text is one free-text substring: one chip showing it verbatim, counting as a
  // single filter, and its dismiss clears it.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(canvas.getByText('draw a card')).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Oracle text: draw a card filter' })
    );
    await expect(args.onFiltersChange).toHaveBeenCalledWith({ oracle: undefined });
  },
};

export const WithKeywords: Story = {
  args: {
    filters: { colors: [], identity: [], rarities: [], keywords: ['Flying', 'Trample'], sets: [] },
  },
  // Each keyword is its own chip (raw English value) and counts toward the group; removing
  // one drops just that keyword, leaving the rest. From two keywords each criterion names how
  // they combine: Any by default.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: '2 active filters' })).toBeInTheDocument();
    await expect(canvas.getByText('Flying')).toBeInTheDocument();
    await expect(canvas.getByText('Trample')).toBeInTheDocument();
    await expect(canvas.getAllByText('Keyword (any):')).toHaveLength(2);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Keyword (any): Flying filter' })
    );
    await expect(args.onFiltersChange).toHaveBeenCalledWith({ keywords: ['Trample'] });
  },
};

/**
 * The operator the user picked shows in the criterion (`Keyword (all)`), and goes when one value
 * is left: a single value has nothing to combine.
 */
export const WithKeywordOperator: Story = {
  render: function Render(args) {
    const [filters, setFilters] = useState<CardFilters>({
      colors: [],
      identity: [],
      rarities: [],
      keywords: ['Flying', 'Trample'],
      keywordsOp: 'and',
      sets: [],
    });
    return (
      <ActiveFilterChips
        {...args}
        filters={filters}
        onFiltersChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('Keyword (all):')).toHaveLength(2);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Remove Keyword (all): Trample filter' })
    );
    await expect(canvas.getByText('Keyword:')).toBeInTheDocument();
    await expect(canvas.queryByText('Keyword (all):')).not.toBeInTheDocument();
  },
};

export const FocusAfterRemoval: Story = {
  // A stateful host so a dismiss actually unmounts the chip — the real WCAG 2.4.3 case:
  // when the button disappears, focus must land on the group, not the document body.
  render: function Render(args) {
    const [filters, setFilters] = useState<CardFilters>({
      colors: ['U', 'R'],
      identity: [],
      rarities: ['mythic'],
      sets: [],
    });
    return (
      <ActiveFilterChips
        filters={filters}
        onFiltersChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
        onReset={() => setFilters({ colors: [], identity: [], rarities: [], sets: [] })}
        onEmptied={args.onEmptied}
        sets={SETS}
        keywords={KEYWORDS}
        wide
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('group', { name: '3 active filters' });

    // The first cross is reachable by Tab (not only by a programmatic focus), after its chip's
    // text, which opens its editor.
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Edit Color: Blue' })).toHaveFocus();
    await userEvent.tab();
    const removeBlue = canvas.getByRole('button', { name: 'Remove Color: Blue filter' });
    await expect(removeBlue).toHaveFocus();

    // Activating it by keyboard really removes the chip, and focus survives on the group.
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('button', { name: 'Remove Color: Blue filter' })).toBeNull();
    await expect(group).toHaveFocus();
    await expect(document.body).not.toHaveFocus();

    // And again from the group to the next remaining chip's cross.
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Remove Color: Red filter' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('button', { name: 'Remove Color: Red filter' })).toBeNull();
    await expect(group).toHaveFocus();

    // Two chips remained after each removal, so the group kept focus and the results-region
    // escape hatch was never used — it fires only when the last filter goes (below).
    await expect(args.onEmptied).not.toHaveBeenCalled();
  },
};

/** A stand-in for the route's always-mounted results region, the `onEmptied` focus target. */
function ClearingHost({ initial }: { initial: CardFilters }) {
  const resultsRef = useRef<HTMLElement>(null);
  const [filters, setFilters] = useState<CardFilters>(initial);
  const empty: CardFilters = { colors: [], identity: [], rarities: [], sets: [] };
  return (
    <>
      <ActiveFilterChips
        filters={filters}
        onFiltersChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
        onReset={() => setFilters(empty)}
        onEmptied={() => resultsRef.current?.focus()}
        sets={SETS}
        keywords={KEYWORDS}
        wide
      />
      <section ref={resultsRef} tabIndex={-1} aria-label="Search results" className="mt-4" />
    </>
  );
}

export const FocusAfterClearingLast: Story = {
  // Removing the *last* chip unmounts the whole group, so focus can no longer rest on it.
  // The component calls onEmptied, which the route points at the results region; focus must
  // land there, never on document.body (WCAG 2.4.3).
  render: () => (
    <ClearingHost initial={{ colors: [], identity: [], rarities: ['mythic'], sets: [] }} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Rarity: Mythic filter' }));

    await expect(canvas.queryByRole('group', { name: /active filter/ })).toBeNull();
    await expect(document.body).not.toHaveFocus();
    await expect(canvas.getByRole('region', { name: 'Search results' })).toHaveFocus();
  },
};

export const FocusAfterReset: Story = {
  // Reset clears every filter at once — same unmount, same focus move to the results region.
  render: () => (
    <ClearingHost initial={{ colors: ['U', 'R'], identity: [], rarities: ['mythic'], sets: [] }} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));

    await expect(canvas.queryByRole('group', { name: /active filter/ })).toBeNull();
    await expect(document.body).not.toHaveFocus();
    await expect(canvas.getByRole('region', { name: 'Search results' })).toHaveFocus();
  },
};
