import type { Meta, StoryObj } from '@storybook/react-vite';

import { expect } from 'storybook/test';

import { Text } from '../../typography/Text/Text';
import { Sigil } from './Sigil';

const meta = {
  title: 'Components/MTG/ManaLoader/Sigil',
  component: Sigil,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div
        role="status"
        aria-label="Preparing workspace"
        className="flex flex-col items-center gap-6"
      >
        <Story />
        <Text as="p" size="sm" tone="muted">
          Preparing your workspace
        </Text>
      </div>
    ),
  ],
  args: { playing: true, size: 'md' },
  argTypes: {
    playing: { control: 'boolean' },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Sigil>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const sigil = canvasElement.querySelector('[data-slot="mana-sigil"]');
    const spinner = canvasElement.querySelector('[data-slot="spinner"]');
    await expect(sigil).toHaveAttribute('aria-hidden', 'true');
    const dimensions = { sm: 96, md: 144, lg: 224 } as const;
    await expect(sigil?.getBoundingClientRect().width).toBe(dimensions[args.size ?? 'md']);
    const glyphDimensions = { sm: 24, md: 36, lg: 56 } as const;
    await expect(spinner?.getBoundingClientRect().width).toBe(glyphDimensions[args.size ?? 'md']);
    await expect(
      canvasElement.querySelectorAll('[data-slot="sigil-active-markers"] > circle')
    ).toHaveLength(5);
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
    const sigil = canvasElement.querySelector('[data-slot="mana-sigil"]');
    await expect(sigil).toHaveAttribute('data-playing', 'false');
    const animations = sigil?.getAnimations({ subtree: true }) ?? [];
    const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
    await expect(animations).toHaveLength(reducedMotion ? 0 : 12);
    for (const animation of animations) await expect(animation.playState).toBe('paused');
  },
};

export const MarkerGeometry: Story = {
  play: async ({ canvasElement }) => {
    const markerGroup = canvasElement.querySelector('[data-slot="sigil-markers"]');
    const track = canvasElement.querySelector<SVGCircleElement>('[data-slot="sigil-marker-track"]');
    const markers = [
      ...canvasElement.querySelectorAll<SVGCircleElement>('[data-slot="sigil-markers"] > circle'),
    ];
    const matrix = track?.getScreenCTM();
    if (!track || !matrix || !markerGroup)
      throw new Error('Expected the sigil marker track and markers');
    const center = new DOMPoint(track.cx.baseVal.value, track.cy.baseVal.value).matrixTransform(
      matrix
    );
    const radius = track.r.baseVal.value * Math.hypot(matrix.a, matrix.b);

    await expect(getComputedStyle(markerGroup).opacity).toBe('1');
    await expect(markers.map((marker) => marker.dataset['mana'])).toEqual([
      'w',
      'u',
      'b',
      'r',
      'g',
    ]);
    await expect(new Set(markers.map((marker) => getComputedStyle(marker).fill)).size).toBe(5);
    for (const marker of markers) {
      await expect(getComputedStyle(marker).fillOpacity).toBe('1');
      const markerMatrix = marker.getScreenCTM();
      if (!markerMatrix) throw new Error('Expected a marker transform');
      const position = new DOMPoint(
        marker.cx.baseVal.value,
        marker.cy.baseVal.value
      ).matrixTransform(markerMatrix);
      await expect(Math.hypot(position.x - center.x, position.y - center.y)).toBeCloseTo(radius, 3);
    }
  },
};

export const SynchronizedMarkers: Story = {
  play: async ({ canvasElement }) => {
    const glyphs = [...canvasElement.querySelectorAll('[data-slot="spinner"] > svg')];
    const markers = [
      ...canvasElement.querySelectorAll('[data-slot="sigil-active-markers"] > circle'),
    ];
    const animations = [...glyphs, ...markers].flatMap((element) => element.getAnimations());

    if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await expect(animations).toHaveLength(0);
      const expected = ['visible', 'hidden', 'hidden', 'hidden', 'hidden'];
      await expect(glyphs.map((glyph) => getComputedStyle(glyph).visibility)).toEqual(expected);
      await expect(markers.map((marker) => getComputedStyle(marker).visibility)).toEqual(expected);
      return;
    }

    await expect(animations).toHaveLength(10);
    await Promise.all(animations.map((animation) => animation.ready));
    await expect(new Set(animations.map((animation) => animation.startTime)).size).toBe(1);
    for (const animation of animations) animation.pause();
    await Promise.all(animations.map((animation) => animation.ready));

    const checkpoints = [
      [0, 0],
      [119, 0],
      [120, 1],
      [240, 2],
      [360, 3],
      [480, 4],
      [600, 0],
    ] as const;
    for (const [time, activeIndex] of checkpoints) {
      for (const animation of animations) animation.currentTime = time;
      const expected = glyphs.map((_, index) => (index === activeIndex ? 'visible' : 'hidden'));
      await expect(glyphs.map((glyph) => getComputedStyle(glyph).visibility)).toEqual(expected);
      await expect(markers.map((marker) => getComputedStyle(marker).visibility)).toEqual(expected);
    }

    for (const animation of animations) animation.play();
  },
};
