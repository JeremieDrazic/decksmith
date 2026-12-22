import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { CardsEmptyState } from './CardsEmptyState';

const meta = {
  title: 'Components/Cards/CardsEmptyState',
  component: CardsEmptyState,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { onClear: fn() },
} satisfies Meta<typeof CardsEmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Interaction: Story = {
  // The single recovery action clears search and filters, by pointer and keyboard.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const clear = canvas.getByRole('button', { name: 'Clear search and filters' });

    await userEvent.click(clear);
    await expect(args.onClear).toHaveBeenCalledOnce();

    clear.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClear).toHaveBeenCalledTimes(2);
  },
};
