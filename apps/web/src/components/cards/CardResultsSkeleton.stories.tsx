import type { Meta, StoryObj } from '@storybook/react-vite';

import { CardResultsSkeleton } from './CardResultsSkeleton';

const meta = {
  title: 'Components/Cards/CardResultsSkeleton',
  component: CardResultsSkeleton,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof CardResultsSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { count: 10 } };

export const Mobile: Story = {
  // Below the `md` breakpoint the placeholders match the list layout.
  args: { count: 6 },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
