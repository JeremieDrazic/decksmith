import type { Meta, StoryObj } from '@storybook/react-vite';

import { expect } from 'storybook/test';

import { MANA_PATHS } from '../../mtg/ManaIcon/mana-paths';
import { Text } from '../../typography/Text/Text';
import { Spinner } from './Spinner';

const meta = {
  title: 'Components/UI/Spinner',
  component: Spinner,
  parameters: { layout: 'centered' },
  args: { size: 'md', playing: true },
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'full'] },
    playing: { control: 'boolean' },
    className: { control: false },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const spinner = canvasElement.querySelector('[data-slot="spinner"]');

    await expect(spinner).toHaveAttribute('aria-hidden', 'true');
    await expect(spinner?.querySelectorAll('svg')).toHaveLength(5);
    await expect(spinner?.getBoundingClientRect().width).toBe(20);
    await expect(spinner?.getBoundingClientRect().height).toBe(20);
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-end gap-6">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Spinner size={size} />
          <Text size="sm" tone="muted">
            {size}
          </Text>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const spinners = [...canvasElement.querySelectorAll('[data-slot="spinner"]')];

    await expect(spinners.map((spinner) => spinner.getBoundingClientRect().width)).toEqual([
      14, 16, 20, 24,
    ]);
  },
};

export const FillContainer: Story = {
  args: { size: 'full' },
  render: (args) => (
    <div className="size-20">
      <Spinner {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const spinner = canvasElement.querySelector('[data-slot="spinner"]');
    await expect(spinner?.getBoundingClientRect().width).toBe(80);
    await expect(spinner?.getBoundingClientRect().height).toBe(80);
  },
};

export const Paused: Story = {
  args: { playing: false },
  play: async ({ canvasElement }) => {
    const spinner = canvasElement.querySelector('[data-slot="spinner"]');
    const glyphs = [...canvasElement.querySelectorAll('[data-slot="spinner"] > svg')];

    await expect(spinner).toHaveAttribute('data-playing', 'false');
    for (const glyph of glyphs) {
      await expect(getComputedStyle(glyph).animationPlayState).toBe('paused');
    }
    await expect(glyphs.map((glyph) => getComputedStyle(glyph).visibility)).toEqual([
      'visible',
      'hidden',
      'hidden',
      'hidden',
      'hidden',
    ]);
  },
};

export const FrameSequence: Story = {
  play: async ({ canvasElement }) => {
    const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
    await expect(
      getComputedStyle(canvasElement).getPropertyValue('--duration-loading-mana-frame').trim()
    ).toBe(reducedMotion ? '0ms' : '120ms');

    const glyphs = [...canvasElement.querySelectorAll('[data-slot="spinner"] > svg')];
    const animations = glyphs.flatMap((glyph) => glyph.getAnimations());

    await expect(animations).toHaveLength(reducedMotion ? 0 : 5);
    await expect(glyphs.map((glyph) => glyph.querySelector('path')?.getAttribute('d'))).toEqual([
      MANA_PATHS.w,
      MANA_PATHS.u,
      MANA_PATHS.b,
      MANA_PATHS.r,
      MANA_PATHS.g,
    ]);

    if (reducedMotion) {
      await expect(glyphs.map((glyph) => getComputedStyle(glyph).visibility)).toEqual([
        'visible',
        'hidden',
        'hidden',
        'hidden',
        'hidden',
      ]);
      return;
    }

    for (const animation of animations) animation.pause();
    await Promise.all(animations.map((animation) => animation.ready));

    const checkpoints = [
      [0, 0],
      [119, 0],
      [120, 1],
      [239, 1],
      [240, 2],
      [359, 2],
      [360, 3],
      [479, 3],
      [480, 4],
      [599, 4],
      [600, 0],
    ] as const;

    for (const [time, activeIndex] of checkpoints) {
      for (const animation of animations) {
        animation.currentTime = time;
      }
      await expect(glyphs.map((glyph) => getComputedStyle(glyph).visibility)).toEqual(
        glyphs.map((_, index) => (index === activeIndex ? 'visible' : 'hidden'))
      );
    }

    for (const glyph of glyphs) {
      await expect(getComputedStyle(glyph).transform).toBe('none');
      await expect(getComputedStyle(glyph).transitionDuration).toBe('0s');
    }

    for (const animation of animations) animation.play();
  },
};
