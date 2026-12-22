import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';

import '../../i18n';
import { CardSortControl } from './CardSortControl';

const meta = {
  title: 'Components/Cards/CardSortControl',
  component: CardSortControl,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { value: undefined, hasQuery: true, onChange: fn() },
} satisfies Meta<typeof CardSortControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithoutQuery: Story = {
  // Relevance only ranks against query text, so it is not offered without a query; the
  // effective default shown is Release date (newest-first — the service default without
  // a query), and the active option is conveyed to assistive tech, not only by the
  // aria-hidden check icon.
  args: { hasQuery: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /Sort/ });
    await expect(trigger).toHaveTextContent('Release date');

    await userEvent.click(trigger);
    await screen.findByRole('menuitem', { name: /Release date/ });
    await expect(screen.queryByRole('menuitem', { name: 'Relevance' })).toBeNull();
    await expect(screen.getByRole('menuitem', { name: /Release date/ })).toHaveAccessibleName(
      /current/i
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Keyboard: Story = {
  // The desktop (menu) shape: the trigger opens on Enter with focus moving into the
  // menu; choosing a criterion commits it, closes the menu and returns focus to the
  // trigger; reopening and Escape also returns focus.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /Sort/ });

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const menu = await screen.findByRole('menu');
    await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true));

    await userEvent.click(screen.getByRole('menuitem', { name: 'Mana value' }));
    await expect(args.onChange).toHaveBeenCalledWith('cmc');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await expect(trigger).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await screen.findByRole('menu');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

export const Mobile: Story = {
  // Below the `md` breakpoint the same control is a bottom sheet (a titled dialog,
  // not a menu). Choosing a criterion commits it and dismisses the sheet; focus
  // returns to the trigger.
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /Sort/ });

    await userEvent.click(trigger);
    const sheet = await screen.findByRole('dialog', { name: 'Sort cards' });
    await expect(within(sheet).getByText('Mana value')).toBeVisible();
    await expect(screen.queryByRole('menu')).toBeNull();

    await userEvent.click(within(sheet).getByRole('button', { name: 'Mana value' }));
    await expect(args.onChange).toHaveBeenCalledWith('cmc');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), { timeout: 2000 });
    await expect(trigger).toHaveFocus();
  },
};
