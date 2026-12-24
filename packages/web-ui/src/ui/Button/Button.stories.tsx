import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Text } from '../../typography/Text/Text';
import { Input } from '../Input/Input';
import { Button } from './Button';

const meta = {
  title: 'Components/UI/Button',
  component: Button,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    children: 'Save deck',
    variant: 'primary',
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
    // icons are React nodes — not editable via controls
    startIcon: { control: false },
    endIcon: { control: false },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { controls: { disable: false } },
};

export const Touch: Story = {
  // The `touch` floor: a small button is bumped to a 44px tap target on mobile widths
  // (WCAG 2.5.8) and released to its `size` at `md`+. Asserted at phone width.
  args: { size: 'sm', touch: true, children: 'Reset' },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Reset' });
    // sm is 32px tall normally; `touch` floors it at 44 on mobile.
    await expect(button.offsetHeight).toBe(44);
  },
};

export const TouchReleased: Story = {
  // The other half of the contract: at md+ (the default test viewport) the floor is released,
  // so a `touch` sm button returns to its own 32px height rather than staying at 44.
  args: { size: 'sm', touch: true, children: 'Reset' },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Reset' });
    await expect(button.offsetHeight).toBe(32);
  },
};

export const Behavior: Story = {
  args: { onClick: fn() },
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args}>Save deck</Button>
      <Button {...args} disabled>
        Disabled
      </Button>
    </div>
  ),
  // The action contract: pointer and keyboard (Enter and Space) each call the
  // handler; a disabled button is inert and never does. Loading has the same
  // "does not fire" guarantee — proved under LoadingBehavior.
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const save = canvas.getByRole('button', { name: 'Save deck' });
    const disabled = canvas.getByRole('button', { name: 'Disabled' });

    await userEvent.click(save);
    save.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(3);

    // A native disabled button has `pointer-events: none`, so force the click past
    // userEvent's guard to prove the handler still never fires.
    await expect(disabled).toBeDisabled();
    await userEvent.click(disabled, { pointerEventsCheck: 0 });
    await expect(args.onClick).toHaveBeenCalledTimes(3);
  },
};

export const Variants: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center justify-items-start gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">primary</span>
      <Button variant="primary">Primary</Button>
      <span className="font-mono text-xs text-text-muted">secondary</span>
      <Button variant="secondary">Secondary</Button>
      <span className="font-mono text-xs text-text-muted">ghost</span>
      <Button variant="ghost">Ghost</Button>
      <span className="font-mono text-xs text-text-muted">destructive</span>
      <Button variant="destructive">Destructive</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center justify-items-start gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">xs</span>
      <Button size="xs">XSmall</Button>
      <span className="font-mono text-xs text-text-muted">sm</span>
      <Button size="sm">Small</Button>
      <span className="font-mono text-xs text-text-muted">md</span>
      <Button size="md">Medium</Button>
      <span className="font-mono text-xs text-text-muted">lg</span>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Button startIcon={<Plus aria-hidden={true} />}>Add card</Button>
        <Button endIcon={<ArrowRight aria-hidden={true} />}>Continue</Button>
        <Button startIcon={<Plus aria-hidden={true} />} endIcon={<ArrowRight aria-hidden={true} />}>
          Both icons
        </Button>
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <Button variant="secondary" startIcon={<Plus aria-hidden={true} />}>
          Secondary
        </Button>
        <Button variant="ghost" startIcon={<Plus aria-hidden={true} />}>
          Ghost
        </Button>
        <Button variant="destructive" startIcon={<Plus aria-hidden={true} />}>
          Destructive
        </Button>
      </div>
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <p className="text-text-muted text-sm font-mono">
        Width is preserved — hover to confirm no layout shift
      </p>
      <div className="flex items-center gap-3 flex-wrap">
        <Button isLoading loadingLabel="Saving…">
          Save deck
        </Button>
        <Button variant="secondary" isLoading loadingLabel="Saving…">
          Save deck
        </Button>
        <Button variant="ghost" isLoading loadingLabel="Cancelling…">
          Cancel
        </Button>
        <Button variant="destructive" isLoading loadingLabel="Deleting…">
          Delete deck
        </Button>
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <p className="text-text-muted text-sm font-mono w-full">With icons (all hidden)</p>
        <Button isLoading loadingLabel="Saving…" startIcon={<Plus aria-hidden={true} />}>
          Save deck
        </Button>
        <Button isLoading loadingLabel="Saving…" endIcon={<ArrowRight aria-hidden={true} />}>
          Continue
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      const indicators = [
        ...canvasElement.querySelectorAll('[data-slot="button-loading-indicator"]'),
      ];
      await expect(indicators).toHaveLength(6);
      await expect(
        indicators.every((indicator) => Number(getComputedStyle(indicator).opacity) > 0)
      ).toBe(true);
    });
    for (const spinner of canvasElement.querySelectorAll('[data-slot="spinner"]')) {
      await expect(spinner.getBoundingClientRect().width).toBe(16);
    }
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
        <Input aria-label="Deck name" defaultValue="Sample deck" />
        <Button type="submit" isLoading={pending} loadingLabel="Saving deck">
          Save deck
        </Button>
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

async function seekLoading(button: HTMLElement, time: number) {
  const content = button.querySelector('[data-slot="button-content"]');
  const indicator = button.querySelector('[data-slot="button-loading-indicator"]');
  if (!content || !indicator) throw new Error('Expected button loading slots');

  const animations = button
    .getAnimations({ subtree: true })
    .filter((animation) => animation instanceof CSSAnimation);
  await expect(animations).toHaveLength(7);
  for (const animation of animations) animation.pause();
  await Promise.all(animations.map((animation) => animation.ready));
  for (const animation of animations) animation.currentTime = time;

  return { content, indicator };
}

export const LoadingBehavior: Story = {
  render: () => <LoadingBehaviorDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const save = canvas.getByRole('button', { name: 'Save deck' });
    const toggle = canvas.getByRole('button', { name: 'Toggle pending' });
    const input = canvas.getByRole('textbox', { name: 'Deck name' });
    const width = save.getBoundingClientRect().width;

    await userEvent.click(toggle);
    await expect(save).toHaveAttribute('aria-disabled', 'true');
    await expect(save).toHaveAttribute('aria-busy', 'true');

    const { content, indicator } = await seekLoading(save, 159);
    await expect(getComputedStyle(content).opacity).toBe('1');
    await expect(getComputedStyle(indicator).opacity).toBe('0');
    await seekLoading(save, 160);
    await expect(getComputedStyle(content).opacity).toBe('0');
    await expect(getComputedStyle(indicator).opacity).toBe('0');
    await seekLoading(save, 260);
    await expect(Number(getComputedStyle(indicator).opacity)).toBeGreaterThan(0);
    await expect(Number(getComputedStyle(indicator).opacity)).toBeLessThan(1);
    await userEvent.click(save);
    await expect(save).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await userEvent.click(input);
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('Submissions: 0')).toBeVisible();

    await expect(save.getBoundingClientRect().width).toBe(width);

    await userEvent.click(toggle);
    await expect(save.querySelector('[data-slot="spinner"]')).toBeNull();
    await expect(save).not.toHaveAttribute('aria-busy');
    await expect(save).not.toHaveAttribute('aria-disabled');
    await expect(getComputedStyle(content).opacity).toBe('1');
    await expect(save.getBoundingClientRect().width).toBe(width);

    await userEvent.click(input);
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('Submissions: 1')).toBeVisible();
    await userEvent.click(save);
    await expect(canvas.getByText('Submissions: 2')).toBeVisible();
  },
};

export const FastLoading: Story = {
  render: () => <LoadingBehaviorDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const save = canvas.getByRole('button', { name: 'Save deck' });
    const toggle = canvas.getByRole('button', { name: 'Toggle pending' });

    await userEvent.click(toggle);
    const { content, indicator } = await seekLoading(save, 80);
    await expect(getComputedStyle(content).opacity).toBe('1');
    await expect(getComputedStyle(indicator).opacity).toBe('0');

    await userEvent.click(toggle);
    await expect(save.querySelector('[data-slot="button-loading-indicator"]')).toBeNull();
    await expect(getComputedStyle(content).opacity).toBe('1');
    await expect(save).not.toHaveAttribute('aria-busy');

    await userEvent.click(toggle);
    const next = await seekLoading(save, 159);
    await expect(next.indicator).not.toBe(indicator);
    await expect(getComputedStyle(next.indicator).opacity).toBe('0');
    await expect(getComputedStyle(next.content).opacity).toBe('1');
    await userEvent.click(toggle);
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="inline-grid grid-cols-[auto_auto] items-center justify-items-start gap-x-8 gap-y-3">
      <span className="font-mono text-xs text-text-muted">primary</span>
      <Button disabled>Primary</Button>
      <span className="font-mono text-xs text-text-muted">secondary</span>
      <Button variant="secondary" disabled>
        Secondary
      </Button>
      <span className="font-mono text-xs text-text-muted">ghost</span>
      <Button variant="ghost" disabled>
        Ghost
      </Button>
      <span className="font-mono text-xs text-text-muted">destructive</span>
      <Button variant="destructive" disabled>
        Destructive
      </Button>
    </div>
  ),
};
