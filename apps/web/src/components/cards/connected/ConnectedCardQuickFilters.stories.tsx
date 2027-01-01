import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import '../../../i18n';

import { ConnectedCardQuickFilters } from './ConnectedCardQuickFilters';
import { withCardsRoute } from './with-cards-route.fixture';

const meta = {
  title: 'Components/Cards/Connected/CardQuickFilters',
  component: ConnectedCardQuickFilters,
  decorators: [
    (Story) => (
      <div className="flex items-center gap-2">
        <Story />
      </div>
    ),
    withCardsRoute,
  ],
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof ConnectedCardQuickFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The selection shown is the one in the URL above. */
export const Playground: Story = {
  parameters: { cardsSearch: { colors: ['U', 'R'], rarities: ['mythic'] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole('button', { name: 'Colours, 2 selected' })
    ).toBeInTheDocument();
    await expect(canvas.getByRole('combobox', { name: /rarity/i })).toHaveTextContent('Mythic');
  },
};

/**
 * A colour from the popover (pointer) and a rarity from the picker (keyboard) each write their
 * own param, keep the other filters and the query, and return to page 1.
 */
export const WritesTheUrl: Story = {
  parameters: { cardsSearch: { q: 'dragon', sets: ['fdn'], page: 3 } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const url = await canvas.findByRole('status', { name: 'URL' });

    await userEvent.click(await canvas.findByRole('button', { name: 'Colours' }));
    const dialog = await body.findByRole('dialog', { name: 'Colours' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Red' }));
    await waitFor(() => expect(url).toHaveTextContent('colors=["R"]'));
    await expect(url).toHaveTextContent('page=1');
    await expect(url).toHaveTextContent('sets=["fdn"]');
    await expect(url).toHaveTextContent('q=dragon');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());

    const rarity = canvas.getByRole('combobox', { name: /rarity/i });
    rarity.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(await body.findByRole('option', { name: 'Mythic' }));
    await waitFor(() => expect(url).toHaveTextContent('rarities=["mythic"]'));
    await expect(url).toHaveTextContent('colors=["R"]');
  },
};
