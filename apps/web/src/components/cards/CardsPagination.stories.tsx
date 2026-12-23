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

export const FirstPage: Story = {
  args: { page: 1 },
  // At the first page Previous is the inert edge: aria-disabled but NOT native `disabled`,
  // so it keeps its place in the tab order and stays focusable. Neither a click nor a
  // keyboard activation may change the page. Next is live.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const previous = canvas.getByRole('button', { name: 'Previous page' });
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await expect(previous).not.toBeDisabled();
    previous.focus();
    await expect(previous).toHaveFocus();
    await userEvent.click(previous);
    await userEvent.keyboard('{Enter}');
    await expect(args.onPageChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole('button', { name: 'Next page' })).not.toHaveAttribute(
      'aria-disabled'
    );
  },
};

export const LastPage: Story = {
  args: { page: 20, pageCount: 20, totalCount: 400 },
  // Symmetric to FirstPage: Next is the inert edge, Previous is live.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole('button', { name: 'Next page' });
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(next).not.toBeDisabled();
    next.focus();
    await expect(next).toHaveFocus();
    await userEvent.click(next);
    await userEvent.keyboard('{Enter}');
    await expect(args.onPageChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole('button', { name: 'Previous page' })).not.toHaveAttribute(
      'aria-disabled'
    );
  },
};

export const SinglePage: Story = {
  args: { page: 1, pageCount: 1, totalCount: 12 },
  // A single page has nothing to paginate → the whole nav is absent.
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('navigation')).toBeNull();
  },
};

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
