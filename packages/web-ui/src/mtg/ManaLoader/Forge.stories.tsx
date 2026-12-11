import type { Meta, StoryObj } from '@storybook/react-vite';

import { expect } from 'storybook/test';

import { useDocumentVisibility } from '../../hooks/use-document-visibility/use-document-visibility';
import { Text } from '../../typography/Text/Text';
import { Spinner } from '../../ui/Spinner/Spinner';

import './Forge.css';

const STAGE_SIZE = 240;
const CARD_WIDTH = 122;
const CARD_HEIGHT = 212;
const CARD_LEFT = (STAGE_SIZE - CARD_WIDTH) / 2;
const CARD_TOP = (STAGE_SIZE - CARD_HEIGHT) / 2;
const WINDOW_LEFT = CARD_LEFT + 16;
const WINDOW_RIGHT = CARD_LEFT + CARD_WIDTH - 16;
const WINDOW_TOP = CARD_TOP + 29;
const WINDOW_BOTTOM = CARD_TOP + CARD_HEIGHT - 38;

function ForgePreview({ playing = true }: { playing?: boolean }) {
  const visible = useDocumentVisibility();
  const active = playing && visible;

  return (
    <div
      data-slot="mana-forge"
      data-playing={active}
      aria-hidden="true"
      className="relative grid size-56 place-items-center text-accent-text"
    >
      <svg
        viewBox={`0 0 ${STAGE_SIZE} ${STAGE_SIZE}`}
        focusable="false"
        className="absolute inset-0 size-full"
      >
        <rect
          data-slot="forge-frame"
          x={CARD_LEFT}
          y={CARD_TOP}
          width={CARD_WIDTH}
          height={CARD_HEIGHT}
          rx="9"
          className="fill-surface stroke-brand"
          strokeWidth="1.2"
        />
        <g className="fill-none stroke-current" strokeWidth="0.8">
          <rect
            x={CARD_LEFT + 6}
            y={CARD_TOP + 6}
            width={CARD_WIDTH - 12}
            height={CARD_HEIGHT - 12}
            rx="6"
            opacity="0.22"
          />
          <rect
            data-slot="forge-window"
            x={WINDOW_LEFT}
            y={WINDOW_TOP}
            width={WINDOW_RIGHT - WINDOW_LEFT}
            height={WINDOW_BOTTOM - WINDOW_TOP}
            rx="3"
            opacity="0.48"
          />
          <path
            d={`M${WINDOW_LEFT + 14} ${CARD_TOP + CARD_HEIGHT - 30}H${WINDOW_RIGHT - 14}`}
            opacity="0.22"
          />
        </g>
        <path
          d="M75 60V40q0-7 7-7h18M165 60V40q0-7-7-7h-18M75 170v28q0 7 7 7h18M165 170v28q0 7-7 7h-18"
          className="fill-none stroke-current"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.74"
        />
        <path
          data-slot="forge-scan"
          d={`M${WINDOW_LEFT + 7} 112H${WINDOW_RIGHT - 7}`}
          className="fill-none stroke-current"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>
      <div className="relative size-15 drop-shadow-accent">
        <Spinner size="full" playing={active} />
      </div>
    </div>
  );
}

const meta = {
  title: 'Components/MTG/ManaLoader/Forge',
  component: ForgePreview,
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
  args: { playing: true },
  argTypes: { playing: { control: 'boolean' } },
} satisfies Meta<typeof ForgePreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const forge = canvasElement.querySelector('[data-slot="mana-forge"]');
    const spinner = canvasElement.querySelector('[data-slot="spinner"]');
    const frame = canvasElement.querySelector('[data-slot="forge-frame"]')?.getBoundingClientRect();
    await expect(forge).toHaveAttribute('aria-hidden', 'true');
    await expect(forge?.getBoundingClientRect().width).toBe(224);
    await expect(spinner?.getBoundingClientRect().width).toBe(60);
    if (!frame) throw new Error('Expected the Forge card frame');
    await expect(frame.width / frame.height).toBeCloseTo(122 / 212, 4);
  },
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
    await expect(animation.effect?.getTiming().duration).toBe(3800);
    animation.pause();
    await animation.ready;
    const positions: number[] = [];

    for (const time of [0, 1900, 3800, 7600]) {
      animation.currentTime = time;
      const beam = scan.getBoundingClientRect();
      positions.push(beam.y);
      await expect(beam.top).toBeGreaterThanOrEqual(scanWindow.top);
      await expect(beam.bottom).toBeLessThanOrEqual(scanWindow.bottom);
      await expect(beam.left).toBeGreaterThan(scanWindow.left);
      await expect(beam.right).toBeLessThan(scanWindow.right);
    }

    await expect(positions[2]).toBeGreaterThan(positions[0] ?? 0);
    animation.play();
  },
};
