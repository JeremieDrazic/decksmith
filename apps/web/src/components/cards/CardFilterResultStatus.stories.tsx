import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import '../../i18n';
import { CardFilterResultStatus } from './CardFilterResultStatus';

const meta = {
  title: 'Components/Cards/CardFilterResultStatus',
  component: CardFilterResultStatus,
  parameters: { layout: 'padded' },
  args: { resultCount: 128 },
} satisfies Meta<typeof CardFilterResultStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing to see: the count is a polite live region read by assistive tech. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status');
    await expect(status).toHaveTextContent('128');
    await expect(status).toHaveClass('sr-only');
  },
};

export const One: Story = {
  args: { resultCount: 1 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('1');
  },
};

/** No result has its own sentence, not "0 cards". */
export const None: Story = {
  args: { resultCount: 0 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).not.toHaveTextContent('0');
  },
};
