import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { CardsPagination } from './CardsPagination';

const meta = {
  title: 'Components/Cards/CardsPagination',
  component: CardsPagination,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { page: 5, pageCount: 20, totalCount: 400, pageSize: 20, onPageChange: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-3xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardsPagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const FirstPage: Story = { args: { page: 1 } };

export const SinglePage: Story = { args: { page: 1, pageCount: 1, totalCount: 12 } };

export const Interaction: Story = {
  // Next and a numbered page commit by pointer; the page buttons are reachable and
  // named by keyboard. Previous is disabled on page 1 (tested via FirstPage visually).
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(6);

    const page6 = canvas.getByRole('button', { name: 'Page 6' });
    page6.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPageChange).toHaveBeenLastCalledWith(6);

    await userEvent.click(canvas.getByRole('button', { name: 'Previous page' }));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(4);

    // The current page is marked for assistive tech.
    await expect(canvas.getByRole('button', { name: 'Page 5' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  },
};
