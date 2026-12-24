import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Text } from '../../typography/Text/Text';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { IconButton } from './IconButton';

const meta = {
  title: 'Components/UI/IconButton',
  component: IconButton,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    icon: <Plus aria-hidden={true} />,
    'aria-label': 'Add card',
    variant: 'ghost',
    size: 'md',
    isLoading: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'ghost', 'destructive'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    isLoading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    loadingLabel: { control: 'text' },
    icon: { control: false },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { icon: <Plus aria-hidden={true} /> },
  parameters: { controls: { disable: false } },
};

export const Touch: Story = {
  // The `touch` floor: a small icon button becomes a 44×44 tap target on mobile widths
  // (WCAG 2.5.8) and releases to its `size` at `md`+. Asserted at phone width.
  args: { size: 'sm', touch: true, icon: <Plus aria-hidden={true} />, 'aria-label': 'Add card' },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Add card' });
    // sm is 32×32 normally; `touch` floors both axes at 44 on mobile.
    await expect(button.offsetHeight).toBe(44);
    await expect(button.offsetWidth).toBe(44);
  },
};

export const Variants: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center justify-items-start gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">primary</span>
      <IconButton
        variant="primary"
        icon={<Plus aria-hidden={true} />}
        aria-label="Add card (primary)"
      />
      <span className="font-mono text-xs text-text-muted">secondary</span>
      <IconButton
        variant="secondary"
        icon={<Plus aria-hidden={true} />}
        aria-label="Add card (secondary)"
      />
      <span className="font-mono text-xs text-text-muted">ghost</span>
      <IconButton
        variant="ghost"
        icon={<Plus aria-hidden={true} />}
        aria-label="Add card (ghost)"
      />
      <span className="font-mono text-xs text-text-muted">destructive</span>
      <IconButton
        variant="destructive"
        icon={<Trash2 aria-hidden={true} />}
        aria-label="Delete deck"
      />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center justify-items-start gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">xs</span>
      <IconButton size="xs" icon={<Plus aria-hidden={true} />} aria-label="Add card (xs)" />
      <span className="font-mono text-xs text-text-muted">sm</span>
      <IconButton size="sm" icon={<Plus aria-hidden={true} />} aria-label="Add card (small)" />
      <span className="font-mono text-xs text-text-muted">md</span>
      <IconButton size="md" icon={<Plus aria-hidden={true} />} aria-label="Add card (medium)" />
      <span className="font-mono text-xs text-text-muted">lg</span>
      <IconButton size="lg" icon={<Plus aria-hidden={true} />} aria-label="Add card (large)" />
    </div>
  ),
};

export const CommonActions: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-text-muted text-sm font-mono mb-3">
          Ghost — toolbar / contextual actions
        </p>
        <div className="flex items-center gap-2">
          <IconButton variant="ghost" icon={<Plus aria-hidden={true} />} aria-label="Add card" />
          <IconButton variant="ghost" icon={<Search aria-hidden={true} />} aria-label="Search" />
          <IconButton variant="ghost" icon={<X aria-hidden={true} />} aria-label="Close" />
        </div>
      </div>
      <div>
        <p className="text-text-muted text-sm font-mono mb-3">Primary — prominent single action</p>
        <div className="flex items-center gap-2">
          <IconButton
            variant="primary"
            size="lg"
            icon={<Plus aria-hidden={true} />}
            aria-label="Add card"
          />
        </div>
      </div>
      <div>
        <p className="text-text-muted text-sm font-mono mb-3">Destructive — danger zone</p>
        <div className="flex items-center gap-2">
          <IconButton
            variant="destructive"
            icon={<Trash2 aria-hidden={true} />}
            aria-label="Delete deck"
          />
          <IconButton
            variant="destructive"
            size="sm"
            icon={<Trash2 aria-hidden={true} />}
            aria-label="Remove card"
          />
        </div>
      </div>
      <div>
        <p className="text-text-muted text-sm font-mono mb-3">xs — chip close, inline actions</p>
        <div className="flex items-center gap-2">
          <IconButton size="xs" icon={<X aria-hidden={true} />} aria-label="Remove tag" />
          <IconButton
            size="xs"
            variant="destructive"
            icon={<X aria-hidden={true} />}
            aria-label="Remove card from deck"
          />
        </div>
      </div>
    </div>
  ),
};

export const LoadingSizes: Story = {
  render: () => (
    <div className="flex items-end gap-6">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <IconButton size={size} icon={<Plus />} aria-label={`Add card (${size})`} isLoading />
          <Text size="sm" tone="muted">
            {size}
          </Text>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const buttons = [...canvasElement.querySelectorAll('[data-slot="button"]')];
    await waitFor(() =>
      expect(
        [...canvasElement.querySelectorAll('[data-slot="button-loading-indicator"]')].every(
          (indicator) => Number(getComputedStyle(indicator).opacity) > 0
        )
      ).toBe(true)
    );

    await expect(buttons.map((button) => button.getBoundingClientRect().width)).toEqual([
      24, 32, 36, 44,
    ]);
    await expect(
      buttons.map(
        (button) => button.querySelector('[data-slot="spinner"]')?.getBoundingClientRect().width
      )
    ).toEqual([14, 16, 20, 24]);
  },
};

export const Loading: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <p className="text-text-muted text-sm font-mono">
        Icon hidden — spinner overlays. Button stays square, no layout shift.
      </p>
      <div className="flex items-center gap-3 flex-wrap">
        <IconButton
          variant="primary"
          icon={<Plus aria-hidden={true} />}
          aria-label="Add card"
          isLoading
          loadingLabel="Adding card…"
        />
        <IconButton
          variant="secondary"
          icon={<Plus aria-hidden={true} />}
          aria-label="Add card"
          isLoading
          loadingLabel="Adding card…"
        />
        <IconButton variant="ghost" icon={<X aria-hidden={true} />} aria-label="Close" isLoading />
        <IconButton
          variant="destructive"
          icon={<Trash2 aria-hidden={true} />}
          aria-label="Delete deck"
          isLoading
          loadingLabel="Deleting…"
        />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      const indicators = [
        ...canvasElement.querySelectorAll('[data-slot="button-loading-indicator"]'),
      ];
      await expect(indicators).toHaveLength(4);
      await expect(
        indicators.every((indicator) => Number(getComputedStyle(indicator).opacity) > 0)
      ).toBe(true);
    });
  },
};

function LoadingBehaviorDemo() {
  const [pending, setPending] = useState(false);
  const [submissions, setSubmissions] = useState(0);

  return (
    <div className="space-y-4">
      <form
        className="flex items-center gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmissions((current) => current + 1);
        }}
      >
        <Input aria-label="Card name" defaultValue="Lightning Bolt" />
        <IconButton
          type="submit"
          icon={<Plus />}
          aria-label="Add card"
          loadingLabel="Adding card"
          isLoading={pending}
        />
      </form>
      <Button variant="secondary" onClick={() => setPending((current) => !current)}>
        Toggle pending
      </Button>
      <Text as="p" role="status">
        Submissions: {submissions}
      </Text>
    </div>
  );
}

export const LoadingBehavior: Story = {
  render: () => <LoadingBehaviorDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const add = canvas.getByRole('button', { name: 'Add card' });
    const toggle = canvas.getByRole('button', { name: 'Toggle pending' });
    const input = canvas.getByRole('textbox', { name: 'Card name' });
    const dimensions = add.getBoundingClientRect();

    await expect(add).toHaveAttribute('type', 'submit');
    await userEvent.click(toggle);
    await expect(add).toHaveAttribute('aria-busy', 'true');
    await expect(add).toHaveAttribute('aria-disabled', 'true');

    const content = add.querySelector('[data-slot="button-content"]');
    const indicator = add.querySelector('[data-slot="button-loading-indicator"]');
    if (!content || !indicator) throw new Error('Expected icon button loading slots');
    const animations = add
      .getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSAnimation);
    await expect(animations).toHaveLength(7);
    for (const animation of animations) animation.pause();
    await Promise.all(animations.map((animation) => animation.ready));
    for (const animation of animations) animation.currentTime = 159;
    await expect(getComputedStyle(content).opacity).toBe('1');
    await expect(getComputedStyle(indicator).opacity).toBe('0');

    for (const animation of animations) animation.currentTime = 260;
    await expect(getComputedStyle(content).opacity).toBe('0');
    await expect(Number(getComputedStyle(indicator).opacity)).toBeGreaterThan(0);
    await userEvent.click(add);
    await expect(add).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await userEvent.click(input);
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('Submissions: 0')).toBeVisible();

    await userEvent.click(toggle);
    await expect(add.querySelector('[data-slot="spinner"]')).toBeNull();
    await expect(getComputedStyle(content).opacity).toBe('1');
    await expect(add).not.toHaveAttribute('aria-busy');
    await expect(add).not.toHaveAttribute('aria-disabled');
    await expect(add.getBoundingClientRect().width).toBe(dimensions.width);
    await expect(add.getBoundingClientRect().height).toBe(dimensions.height);

    await userEvent.click(input);
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('Submissions: 1')).toBeVisible();
    await userEvent.click(add);
    await expect(canvas.getByText('Submissions: 2')).toBeVisible();
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center justify-items-start gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">primary</span>
      <IconButton
        variant="primary"
        icon={<Plus aria-hidden={true} />}
        aria-label="Add card"
        disabled
      />
      <span className="font-mono text-xs text-text-muted">secondary</span>
      <IconButton
        variant="secondary"
        icon={<Plus aria-hidden={true} />}
        aria-label="Add card"
        disabled
      />
      <span className="font-mono text-xs text-text-muted">ghost</span>
      <IconButton
        variant="ghost"
        icon={<Search aria-hidden={true} />}
        aria-label="Search"
        disabled
      />
      <span className="font-mono text-xs text-text-muted">destructive</span>
      <IconButton
        variant="destructive"
        icon={<Trash2 aria-hidden={true} />}
        aria-label="Delete deck"
        disabled
      />
    </div>
  ),
};
