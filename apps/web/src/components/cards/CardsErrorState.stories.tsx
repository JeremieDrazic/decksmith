import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { CardsErrorState } from './CardsErrorState';

const meta = {
  title: 'Components/Cards/CardsErrorState',
  component: CardsErrorState,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { onRetry: fn() },
} satisfies Meta<typeof CardsErrorState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Interaction: Story = {
  // Announced as an alert; retry refetches, by pointer and keyboard.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toBeInTheDocument();

    const retry = canvas.getByRole('button', { name: 'Try again' });
    await userEvent.click(retry);
    await expect(args.onRetry).toHaveBeenCalledOnce();

    retry.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onRetry).toHaveBeenCalledTimes(2);
  },
};
