import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { CardFiltersTrigger } from './CardFiltersTrigger';

const meta = {
  title: 'Components/Cards/CardFiltersTrigger',
  component: CardFiltersTrigger,
  parameters: { layout: 'padded' },
  args: { activeCount: 0, wide: true, onClick: fn() },
} satisfies Meta<typeof CardFiltersTrigger>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The count is in the accessible name; the badge repeats it for the eye only. */
export const WithActiveFilters: Story = {
  args: { activeCount: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Filters, 2 active filters' });
    await expect(within(button).getByText('2')).toHaveAttribute('aria-hidden', 'true');
  },
};

/** At phone width the label is for assistive tech only: the button is an icon and its badge. */
export const Mobile: Story = {
  args: { activeCount: 2, wide: false },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Filters, 2 active filters' });
    await expect(within(button).getByText('Filters')).toHaveClass('sr-only');
  },
};

/** A press reaches the handler the drawer adds, by pointer and by keyboard. */
export const Interaction: Story = {
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Filters' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(3);
  },
};
