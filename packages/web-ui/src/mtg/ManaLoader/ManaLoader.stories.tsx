import type { Meta, StoryObj } from '@storybook/react-vite';

import { expect } from 'storybook/test';

import { Text } from '../../typography/Text/Text';
import { ManaLoader } from './ManaLoader';

const meta = {
  title: 'Components/MTG/ManaLoader',
  component: ManaLoader,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div
        role="status"
        aria-label="Preparing content"
        className="flex flex-col items-center gap-6"
      >
        <Story />
        <Text as="p" size="sm" tone="muted">
          Preparing your content
        </Text>
      </div>
    ),
  ],
  args: { variant: 'sigil', size: 'md', playing: true },
  argTypes: {
    variant: { control: 'select', options: ['sigil', 'forge'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    playing: { control: 'boolean' },
  },
} satisfies Meta<typeof ManaLoader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const variant = args.variant ?? 'sigil';
    const composition = canvasElement.querySelector(`[data-slot="mana-${variant}"]`);
    const otherVariant = variant === 'sigil' ? 'forge' : 'sigil';
    const dimensions = { sm: 96, md: 144, lg: 224 } as const;
    await expect(composition).toHaveAttribute('aria-hidden', 'true');
    await expect(composition?.getBoundingClientRect().width).toBe(dimensions[args.size ?? 'md']);
    await expect(canvasElement.querySelector(`[data-slot="mana-${otherVariant}"]`)).toBeNull();
    await expect(composition?.querySelectorAll('[data-slot="spinner"]')).toHaveLength(1);
    await expect(composition).toHaveAttribute('data-playing', String(args.playing ?? true));
    if (args.playing === false) {
      for (const animation of composition?.getAnimations({ subtree: true }) ?? []) {
        await expect(animation.playState).toBe('paused');
      }
    }
  },
};

export const Forge: Story = {
  ...Playground,
  args: { variant: 'forge' },
};

export const Compact: Story = {
  ...Playground,
  args: { size: 'sm' },
};

export const Large: Story = {
  ...Playground,
  args: { size: 'lg' },
};

export const Paused: Story = {
  ...Playground,
  args: { variant: 'forge', playing: false },
};

export const MultipleInstances: Story = {
  render: (args) => (
    <div className="flex flex-wrap justify-center gap-4">
      <ManaLoader {...args} variant="forge" size="sm" />
      <ManaLoader {...args} variant="forge" size="sm" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const compositions = canvasElement.querySelectorAll('[data-slot="mana-forge"]');
    await expect(compositions).toHaveLength(2);
    const filterIds: string[] = [];
    for (const composition of compositions) {
      const filter = composition.querySelector('filter');
      if (!filter) throw new Error('Expected the Forge glow filter');
      filterIds.push(filter.id);
      await expect(composition.querySelector('[data-slot="forge-scan-glow"]')).toHaveAttribute(
        'filter',
        `url(#${filter.id})`
      );
    }
    await expect(new Set(filterIds).size).toBe(compositions.length);
  },
};
