import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import '../../../i18n';

import { ConnectedActiveFilterChips } from './ConnectedActiveFilterChips';
import { withCardsRoute } from './with-cards-route.fixture';

const meta = {
  title: 'Components/Cards/Connected/ActiveFilterChips',
  component: ConnectedActiveFilterChips,
  decorators: [withCardsRoute],
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { onEmptied: fn(), wide: true },
} satisfies Meta<typeof ConnectedActiveFilterChips>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The chips come from the URL shown above them. */
export const Playground: Story = {
  parameters: { cardsSearch: { colors: ['U', 'R'], rarities: ['mythic'], sets: ['fdn'] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole('group', { name: '4 active filters' })
    ).toBeInTheDocument();
    await expect(
      await canvas.findByRole('button', { name: 'Remove Edition: FDN filter' })
    ).toBeInTheDocument();
  },
};

/** No filter in the URL: no chip group at all. */
export const Empty: Story = {
  parameters: { cardsSearch: {} },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole('status', { name: 'URL' })).toHaveTextContent('/cards');
    await expect(canvas.queryByRole('group')).toBeNull();
  },
};

/**
 * Removing a chip, by pointer then by keyboard, writes the URL: the value leaves its param, the
 * other filters stay, and the page returns to 1. The chip is gone because the URL changed, not
 * because a local state did.
 */
export const RemoveWritesTheUrl: Story = {
  parameters: { cardsSearch: { colors: ['U', 'R'], rarities: ['mythic'], page: 3 } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const url = await canvas.findByRole('status', { name: 'URL' });
    await expect(url).toHaveTextContent('page=3');

    await userEvent.click(await canvas.findByRole('button', { name: 'Remove Color: Blue filter' }));
    await waitFor(() => expect(url).toHaveTextContent('colors=["R"]'));
    await expect(url).toHaveTextContent('rarities=["mythic"]');
    await expect(url).toHaveTextContent('page=1');
    await expect(canvas.queryByRole('button', { name: 'Remove Color: Blue filter' })).toBeNull();

    canvas.getByRole('button', { name: 'Remove Rarity: Mythic filter' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(url).not.toHaveTextContent('rarities'));
    await expect(canvas.getByRole('group', { name: '1 active filter' })).toBeInTheDocument();
    await expect(args.onEmptied).not.toHaveBeenCalled();

    // The last chip: the group empties, and the route is told so it can move focus to the results.
    canvas.getByRole('button', { name: 'Remove Color: Red filter' }).focus();
    await userEvent.keyboard(' ');
    await waitFor(() => expect(url).not.toHaveTextContent('colors'));
    await expect(canvas.queryByRole('group')).toBeNull();
    await expect(args.onEmptied).toHaveBeenCalled();
  },
};

/** Reset clears every filter of the URL, keeps the query and the sort, and reports the group empty. */
export const ResetClearsTheFilters: Story = {
  parameters: { cardsSearch: { q: 'dragon', sort: 'name', colors: ['U'], keywords: ['Flying'] } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const url = await canvas.findByRole('status', { name: 'URL' });

    const reset = await canvas.findByRole('button', { name: 'Reset' });
    reset.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(url).not.toHaveTextContent('colors'));
    await expect(url).not.toHaveTextContent('keywords');
    await expect(url).toHaveTextContent('q=dragon');
    await expect(url).toHaveTextContent('sort=name');
    await expect(canvas.queryByRole('group')).toBeNull();
    await expect(args.onEmptied).toHaveBeenCalled();
  },
};

/** At phone width the same URL drives the compact shape: one button opening the sheet of filters. */
export const Mobile: Story = {
  args: { wide: false },
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    cardsSearch: { colors: ['U', 'R'], rarities: ['mythic'] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole('status', { name: 'URL' })).toHaveTextContent('colors');
    const row = await canvas.findByRole('group', { name: '3 active filters' });
    // On a phone the chips stay on one row that scrolls sideways inside the bar: they never wrap,
    // and the page itself never scrolls sideways.
    const tops = within(row)
      .getAllByRole('button', { name: /^Edit / })
      .map((chip) => Math.round(chip.getBoundingClientRect().top));
    await expect(new Set(tops).size).toBe(1);
    await expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    // Both targets of a chip are 44px tall there.
    const remove = within(row).getByRole('button', { name: 'Remove Rarity: Mythic filter' });
    await expect(remove.getBoundingClientRect().height).toBe(44);
    await expect(remove.getBoundingClientRect().width).toBe(44);
  },
};
