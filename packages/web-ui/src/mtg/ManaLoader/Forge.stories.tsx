import type { Meta, StoryObj } from '@storybook/react-vite';

import { expect } from 'storybook/test';

import { Text } from '../../typography/Text/Text';
import { Forge } from './Forge';

const meta = {
  title: 'Components/MTG/ManaLoader/Forge',
  component: Forge,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div
        role="status"
        aria-label="Preparing print sheet"
        className="flex flex-col items-center gap-6"
      >
        <Story />
        <Text as="p" size="sm" tone="muted">
          Preparing your print sheet
        </Text>
      </div>
    ),
  ],
  args: { playing: true, size: 'md' },
  argTypes: {
    playing: { control: 'boolean' },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Forge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const forge = canvasElement.querySelector('[data-slot="mana-forge"]');
    const spinner = canvasElement.querySelector('[data-slot="spinner"]');
    const frame = canvasElement.querySelector('[data-slot="forge-frame"]')?.getBoundingClientRect();
    await expect(forge).toHaveAttribute('aria-hidden', 'true');
    await expect(canvasElement.querySelector('[data-slot="forge-signature"]')).toHaveTextContent(
      'DECKSMITH'
    );
    const scan = canvasElement.querySelector('[data-slot="forge-scan"]');
    if (!scan) throw new Error('Expected the Forge scan beam');
    const glow = scan.querySelector('[data-slot="forge-scan-glow"]');
    await expect(glow).toHaveAttribute('stroke-width', '10');
    await expect(glow?.getAttribute('filter')).toMatch(/^url\(#.+\)$/);
    const dimensions = { sm: 96, md: 144, lg: 224 } as const;
    await expect(forge?.getBoundingClientRect().width).toBe(dimensions[args.size ?? 'md']);
    const glyphDimensions = { sm: 26, md: 38, lg: 60 } as const;
    await expect(spinner?.getBoundingClientRect().width).toBe(glyphDimensions[args.size ?? 'md']);
    if (!frame) throw new Error('Expected the Forge card frame');
    await expect(frame.width / frame.height).toBeCloseTo(122 / 212, 4);
  },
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
  args: { playing: false },
  play: async ({ canvasElement }) => {
    const forge = canvasElement.querySelector('[data-slot="mana-forge"]');
    await expect(forge).toHaveAttribute('data-playing', 'false');
    const animations = forge?.getAnimations({ subtree: true }) ?? [];
    const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
    await expect(animations).toHaveLength(reducedMotion ? 0 : 6);
    for (const animation of animations) await expect(animation.playState).toBe('paused');
  },
};

export const ScanBounds: Story = {
  play: async ({ canvasElement }) => {
    const scanWindow = canvasElement
      .querySelector('[data-slot="forge-window"]')
      ?.getBoundingClientRect();
    const scan = canvasElement.querySelector('[data-slot="forge-scan"]');
    if (!scanWindow || !scan) throw new Error('Expected the Forge scan window and beam');

    if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await expect(scan.getAnimations()).toHaveLength(0);
      await expect(getComputedStyle(scan).visibility).toBe('hidden');
      return;
    }

    const animations = scan.getAnimations();
    await expect(animations).toHaveLength(1);
    const animation = animations[0];
    if (!animation) throw new Error('Expected the Forge scan animation');
    await expect(animation.effect?.getTiming().duration).toBe(2000);
    animation.pause();
    await animation.ready;
    const positions: number[] = [];

    for (const time of [0, 1000, 2000, 4000]) {
      animation.currentTime = time;
      const beam = scan.getBoundingClientRect();
      positions.push(beam.y);
      await expect(beam.top).toBeGreaterThanOrEqual(scanWindow.top);
      await expect(beam.bottom).toBeLessThanOrEqual(scanWindow.bottom);
      await expect(beam.left).toBeGreaterThan(scanWindow.left);
      await expect(beam.right).toBeLessThan(scanWindow.right);
    }

    await expect(positions[2]).toBeGreaterThan(positions[0] ?? 0);
    await expect(positions[1]).toBeCloseTo(((positions[0] ?? 0) + (positions[2] ?? 0)) / 2, 1);
    animation.play();
  },
};
