import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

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
  // Relevance only ranks against query text, so it is not offered without a query;
  // the effective default shown is Name (the service default without a query).
  args: { hasQuery: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole('button', { name: 'Sort cards' });
    await expect(trigger).toHaveTextContent('Name');

    await userEvent.click(trigger);
    await body.findByRole('button', { name: 'Release date' });
    await expect(body.queryByRole('button', { name: 'Relevance' })).toBeNull();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

export const Interaction: Story = {
  // Choosing a criterion commits it and closes the popover (pointer); the popover
  // opens by keyboard and Escape dismisses it, returning focus to the trigger.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole('button', { name: 'Sort cards' });

    await userEvent.click(trigger);
    await userEvent.click(await body.findByRole('button', { name: 'Mana value' }));
    await expect(args.onChange).toHaveBeenCalledWith('cmc');
    await waitFor(() => expect(trigger).toHaveFocus());

    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
