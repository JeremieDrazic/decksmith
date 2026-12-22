import type { Meta, StoryObj } from '@storybook/react-vite';

import { CardGridSkeleton } from './CardGridSkeleton';

const meta = {
  title: 'Components/Cards/CardGridSkeleton',
  component: CardGridSkeleton,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof CardGridSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { count: 10 } };

export const Mobile: Story = {
  args: { count: 6 },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
