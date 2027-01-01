import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import '../../../i18n';

import { ConnectedCardFilterDrawer } from './ConnectedCardFilterDrawer';
import { withCardsRoute } from './with-cards-route.fixture';

const meta = {
  title: 'Components/Cards/Connected/CardFilterDrawer',
  component: ConnectedCardFilterDrawer,
  decorators: [withCardsRoute],
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { wide: true },
} satisfies Meta<typeof ConnectedCardFilterDrawer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No filter in the URL: a plain Filters button. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole('button', { name: 'Filters' })).toBeInTheDocument();
  },
};

/** The button's count is the number of active filters in the URL shown above it. */
export const CountFromTheUrl: Story = {
  parameters: { cardsSearch: { colors: ['U', 'R'], rarities: ['mythic'], cmcMin: 2 } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole('button', { name: 'Filters, 4 active filters' })
    ).toBeInTheDocument();
  },
};

/**
 * One journey through the four connected parts. A colour picked in the panel writes the URL and
 * returns to page 1; the button's count and the footer's result count follow; Reset clears the
 * filters, keeps the query, and leaves focus in the panel; Escape returns focus to the button.
 */
export const FilterThenReset: Story = {
  parameters: { cardsSearch: { q: 'dragon', page: 3 } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const url = await canvas.findByRole('status', { name: 'URL' });
    const trigger = await canvas.findByRole('button', { name: 'Filters' });

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await body.findByRole('dialog');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(await within(dialog).findByRole('button', { name: /128/ })).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Red' }));
    await waitFor(() => expect(url).toHaveTextContent('colors=["R"]'));
    await expect(url).toHaveTextContent('page=1');
    await expect(url).toHaveTextContent('q=dragon');
    await expect(await within(dialog).findByRole('button', { name: /42/ })).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(url).not.toHaveTextContent('colors'));
    await expect(url).toHaveTextContent('q=dragon');
    const confirm = await within(dialog).findByRole('button', { name: /128/ });
    await expect(confirm).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger).toHaveAccessibleName('Filters');
  },
};

/**
 * The count survives the drawer being closed while a search loads. Green is the colour the story
 * API never answers: the drawer keeps the last count, and still shows it when it is reopened
 * during the load, instead of starting again from "0 cards".
 */
export const CountKeptWhileLoading: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const url = await canvas.findByRole('status', { name: 'URL' });

    await userEvent.click(await canvas.findByRole('button', { name: 'Filters' }));
    const dialog = await body.findByRole('dialog');
    await expect(await within(dialog).findByRole('button', { name: /128/ })).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Green' }));
    await waitFor(() => expect(url).toHaveTextContent('colors=["G"]'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());

    await userEvent.click(canvas.getByRole('button', { name: 'Filters, 1 active filter' }));
    const reopened = await body.findByRole('dialog');
    await expect(within(reopened).getByRole('button', { name: /128/ })).toBeInTheDocument();
  },
};

/** At phone width the same parts fill a bottom sheet, and the button is an icon with its count. */
export const Mobile: Story = {
  args: { wide: false },
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    cardsSearch: { colors: ['U'] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filters, 1 active filter' }));
    const dialog = await body.findByRole('dialog');
    await expect(await within(dialog).findByRole('button', { name: /42/ })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Filters, 1 active filter' })).toHaveFocus()
    );
  },
};
