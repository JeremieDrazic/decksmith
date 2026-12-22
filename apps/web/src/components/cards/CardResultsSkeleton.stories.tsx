import type { Meta, StoryObj } from '@storybook/react-vite';

import { CardResultsSkeleton } from './CardResultsSkeleton';

const meta = {
  title: 'Components/Cards/CardResultsSkeleton',
  component: CardResultsSkeleton,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { count: 10, wide: true },
} satisfies Meta<typeof CardResultsSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Mobile: Story = {
  // The list-shaped placeholders the route shows below the `md` breakpoint.
  args: { count: 6, wide: false },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
