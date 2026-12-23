import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import '../../i18n';
import { CardResults } from './CardResults';
import { SAMPLE_CARDS } from './card-sample.fixture';

const CARDS = Object.values(SAMPLE_CARDS);

const meta = {
  title: 'Components/Cards/CardResults',
  component: CardResults,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { results: CARDS, wide: true },
} satisfies Meta<typeof CardResults>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The gallery grid: one labelled list of all results. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole('list', { name: 'Search results' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(CARDS.length);
    // Every result is actually rendered — not just the right number of empty cells.
    await Promise.all(
      CARDS.map((card) => expect(within(list).getByText(card.name)).toBeInTheDocument())
    );
  },
};

export const Mobile: Story = {
  // The list layout the route shows below the `md` breakpoint.
  args: { wide: false },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Same accessible name and item count — only the visual shape differs.
    const list = canvas.getByRole('list', { name: 'Search results' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(CARDS.length);
    await Promise.all(
      CARDS.map((card) => expect(within(list).getByText(card.name)).toBeInTheDocument())
    );
  },
};
