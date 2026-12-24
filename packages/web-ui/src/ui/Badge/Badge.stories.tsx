import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Badge } from './Badge';

const meta = {
  title: 'Components/UI/Badge',
  component: Badge,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    children: 'Commander',
    variant: 'status',
    tone: 'default',
    size: 'md',
    dot: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['status', 'value', 'count'] },
    tone: {
      control: 'select',
      options: ['default', 'accent', 'success', 'warning', 'error', 'info'],
      description: 'Colour — applies to the `status` variant only (ignored by value/count).',
    },
    size: { control: 'select', options: ['sm', 'md'] },
    dot: { control: 'boolean' },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { controls: { disable: false } },
};

export const Variants: Story = {
  // The three shapes: a bordered mono status chip (tone-coloured), a readable body-font value
  // label, and a solid accent numeric count pip — a circle for one digit, a pill for more
  // (positioned by its caller; shown inline here).
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">status</span>
      <Badge variant="status" tone="success" dot>
        Synced
      </Badge>
      <span className="font-mono text-xs text-text-muted">value</span>
      <Badge variant="value">Newest first</Badge>
      <span className="font-mono text-xs text-text-muted">count · 1 digit</span>
      <Badge variant="count" size="md" aria-hidden="true">
        3
      </Badge>
      <span className="font-mono text-xs text-text-muted">count · 2 digits</span>
      <Badge variant="count" size="md" aria-hidden="true">
        128
      </Badge>
    </div>
  ),
};

export const CountIgnoresTone: Story = {
  // The regression this refactor exists to prevent: a `count` pip is self-coloured, so an
  // incompatible `tone` must not leak a competing background (the old fragile-override failure).
  render: () => (
    <Badge variant="count" tone="error" size="sm" aria-hidden="true">
      9
    </Badge>
  ),
  play: async ({ canvasElement }) => {
    const pip = canvasElement.querySelector('[data-slot="badge"]');
    if (pip === null) {
      throw new Error('expected the count badge');
    }
    // Solid accent, never the error tone's subtle background.
    await expect(pip).toHaveClass('bg-accent');
    await expect(pip.className).not.toContain('bg-error');
  },
};

export const Tones: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">default</span>
      <Badge tone="default">Default</Badge>
      <span className="font-mono text-xs text-text-muted">accent</span>
      <Badge tone="accent">Accent</Badge>
      <span className="font-mono text-xs text-text-muted">success</span>
      <Badge tone="success">Success</Badge>
      <span className="font-mono text-xs text-text-muted">warning</span>
      <Badge tone="warning">Warning</Badge>
      <span className="font-mono text-xs text-text-muted">error</span>
      <Badge tone="error">Error</Badge>
      <span className="font-mono text-xs text-text-muted">info</span>
      <Badge tone="info">Info</Badge>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">sm</span>
      <Badge size="sm">Small</Badge>
      <span className="font-mono text-xs text-text-muted">md</span>
      <Badge size="md">Medium</Badge>
    </div>
  ),
};

export const WithDot: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">default</span>
      <Badge tone="default" dot>
        Offline
      </Badge>
      <span className="font-mono text-xs text-text-muted">success</span>
      <Badge tone="success" dot>
        Synced
      </Badge>
      <span className="font-mono text-xs text-text-muted">warning</span>
      <Badge tone="warning" dot>
        Pending
      </Badge>
      <span className="font-mono text-xs text-text-muted">error</span>
      <Badge tone="error" dot>
        Failed
      </Badge>
    </div>
  ),
};

export const Examples: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-text-muted text-sm font-mono mr-2">Collection</span>
        <Badge tone="success" dot>
          Synced
        </Badge>
        <Badge tone="warning">3 missing</Badge>
        <Badge tone="error">Out of stock</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-text-muted text-sm font-mono mr-2">Deck</span>
        <Badge tone="accent">100 cards</Badge>
        <Badge tone="info">Avg CMC 2.4</Badge>
        <Badge size="sm">Updated 2d ago</Badge>
      </div>
    </div>
  ),
};
