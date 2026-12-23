import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { CardResultsSkeleton } from './CardResultsSkeleton';

const meta = {
  title: 'Components/Cards/CardResultsSkeleton',
  component: CardResultsSkeleton,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { count: 10, wide: true },
} satisfies Meta<typeof CardResultsSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Asserts the decorative contract: removed from the a11y tree (so no bogus "list" is
 * announced while loading) and one placeholder per requested `count`.
 */
const assertDecorativePlaceholders =
  (count: number) =>
  async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
    await expect(within(canvasElement).queryByRole('list')).toBeNull();
    const list = canvasElement.querySelector('ul');
    if (list === null) {
      throw new Error('expected the skeleton list');
    }
    await expect(list).toHaveAttribute('aria-hidden', 'true');
    await expect(list.querySelectorAll(':scope > li')).toHaveLength(count);
  };

export const Playground: Story = { play: assertDecorativePlaceholders(10) };

export const Mobile: Story = {
  // The list-shaped placeholders the route shows below the `md` breakpoint.
  args: { count: 6, wide: false },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: assertDecorativePlaceholders(6),
};
