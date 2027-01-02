import type { Meta, StoryObj } from '@storybook/react-vite';
import { noop } from '@decksmith/utils';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Tag } from './Tag';

const meta = {
  title: 'Components/UI/Tag',
  component: Tag,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    children: 'Competitive',
    tone: 'default',
    size: 'md',
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['default', 'accent', 'success', 'warning', 'error', 'info'],
    },
    size: { control: 'select', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { onDismiss: noop, dismissLabel: 'Remove Competitive tag' },
  parameters: { controls: { disable: false } },
};

export const Tones: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">default</span>
      <Tag tone="default">Default</Tag>
      <span className="font-mono text-xs text-text-muted">accent</span>
      <Tag tone="accent">Accent</Tag>
      <span className="font-mono text-xs text-text-muted">success</span>
      <Tag tone="success">Success</Tag>
      <span className="font-mono text-xs text-text-muted">warning</span>
      <Tag tone="warning">Warning</Tag>
      <span className="font-mono text-xs text-text-muted">error</span>
      <Tag tone="error">Error</Tag>
      <span className="font-mono text-xs text-text-muted">info</span>
      <Tag tone="info">Info</Tag>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">sm</span>
      <Tag size="sm">Small</Tag>
      <span className="font-mono text-xs text-text-muted">md</span>
      <Tag size="md">Medium</Tag>
    </div>
  ),
  // A tag is a label, not a control: it has its own two heights (20 and 24px), off the control
  // scale a chip follows.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const heightOf = (text: string) =>
      canvas.getByText(text).closest('[data-slot="tag"]')?.getBoundingClientRect().height;
    await expect(heightOf('Small')).toBe(20);
    await expect(heightOf('Medium')).toBe(24);
  },
};

export const Dismissible: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">default</span>
      <Tag tone="default" onDismiss={noop} dismissLabel="Remove Default tag">
        Default
      </Tag>
      <span className="font-mono text-xs text-text-muted">accent</span>
      <Tag tone="accent" onDismiss={noop} dismissLabel="Remove Accent tag">
        Accent
      </Tag>
      <span className="font-mono text-xs text-text-muted">success</span>
      <Tag tone="success" onDismiss={noop} dismissLabel="Remove Success tag">
        Success
      </Tag>
      <span className="font-mono text-xs text-text-muted">warning</span>
      <Tag tone="warning" onDismiss={noop} dismissLabel="Remove Warning tag">
        Warning
      </Tag>
      <span className="font-mono text-xs text-text-muted">error</span>
      <Tag tone="error" onDismiss={noop} dismissLabel="Remove Error tag">
        Error
      </Tag>
    </div>
  ),
};

export const Dismissing: Story = {
  args: { onDismiss: fn(), dismissLabel: 'Remove Competitive tag' },
  // The dismiss affordance is a real, labelled button: pointer and keyboard both
  // reach onDismiss, and its accessible name is the localised dismissLabel (not
  // the bare glyph). The Tag does not remove itself — that is the parent's job.
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const dismiss = canvas.getByRole('button', { name: 'Remove Competitive tag' });

    await userEvent.click(dismiss);
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);

    dismiss.focus();
    await expect(dismiss).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onDismiss).toHaveBeenCalledTimes(2);
    await userEvent.keyboard(' ');
    await expect(args.onDismiss).toHaveBeenCalledTimes(3);
  },
};

export const Examples: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-text-muted text-sm font-mono mr-2">Collection tags</span>
        <Tag tone="accent" onDismiss={noop} dismissLabel="Remove Foil tag">
          Foil
        </Tag>
        <Tag tone="default" onDismiss={noop} dismissLabel="Remove Signed tag">
          Signed
        </Tag>
        <Tag tone="success" onDismiss={noop} dismissLabel="Remove NM tag">
          NM
        </Tag>
        <Tag tone="warning" onDismiss={noop} dismissLabel="Remove SP tag">
          SP
        </Tag>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-text-muted text-sm font-mono mr-2">Static labels</span>
        <Tag size="sm" tone="info">
          cEDH
        </Tag>
        <Tag size="sm" tone="accent">
          Competitive
        </Tag>
        <Tag size="sm">Budget</Tag>
      </div>
    </div>
  ),
};
