import type { Meta, StoryObj } from '@storybook/react-vite';
import { LayoutGrid, List, Table } from 'lucide-react';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { ToggleGroup, ToggleGroupItem } from './ToggleGroup';

const meta = {
  title: 'Components/UI/ToggleGroup',
  component: ToggleGroup,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ToggleGroup aria-label="Text alignment">
      <ToggleGroupItem value="left">Left</ToggleGroupItem>
      <ToggleGroupItem value="center">Center</ToggleGroupItem>
      <ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Touch: Story = {
  // `touch` on the group floors every item at a 44px tap target on mobile widths (WCAG 2.5.8),
  // released to its `size` at `md`+. Set once on the group, inherited by the items.
  render: () => (
    <ToggleGroup touch size="sm" variant="secondary" aria-label="Rarity">
      <ToggleGroupItem value="all">All</ToggleGroupItem>
      <ToggleGroupItem value="rare">Rare</ToggleGroupItem>
    </ToggleGroup>
  ),
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Both items inherit `touch` from the group (context propagation): each floors at 44 on mobile.
    await expect(canvas.getByRole('button', { name: 'All' }).offsetHeight).toBe(44);
    await expect(canvas.getByRole('button', { name: 'Rare' }).offsetHeight).toBe(44);
  },
};

export const TouchReleased: Story = {
  // The other half of the contract: at md+ (the default test viewport) the floor is released,
  // so the `touch` sm items return to their own 32px height.
  render: () => (
    <ToggleGroup touch size="sm" variant="secondary" aria-label="Rarity">
      <ToggleGroupItem value="all">All</ToggleGroupItem>
      <ToggleGroupItem value="rare">Rare</ToggleGroupItem>
    </ToggleGroup>
  ),
  play: async ({ canvasElement }) => {
    const item = within(canvasElement).getByRole('button', { name: 'Rare' });
    await expect(item.offsetHeight).toBe(32);
  },
};

export const ViewSwitcher: Story = {
  render: () => (
    <ToggleGroup defaultValue={['grid']} aria-label="Collection view">
      <ToggleGroupItem value="grid" aria-label="Grid view">
        <LayoutGrid aria-hidden={true} />
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="List view">
        <List aria-hidden={true} />
      </ToggleGroupItem>
      <ToggleGroupItem value="table" aria-label="Table view">
        <Table aria-hidden={true} />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Attached: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-text-muted text-xs font-mono">ghost + spacing=0</p>
        <ToggleGroup spacing={0} aria-label="Format">
          <ToggleGroupItem value="standard">Standard</ToggleGroupItem>
          <ToggleGroupItem value="modern">Modern</ToggleGroupItem>
          <ToggleGroupItem value="commander">Commander</ToggleGroupItem>
          <ToggleGroupItem value="legacy">Legacy</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-text-muted text-xs font-mono">secondary + spacing=0</p>
        <ToggleGroup variant="secondary" spacing={0} aria-label="Format">
          <ToggleGroupItem value="standard">Standard</ToggleGroupItem>
          <ToggleGroupItem value="modern">Modern</ToggleGroupItem>
          <ToggleGroupItem value="commander">Commander</ToggleGroupItem>
          <ToggleGroupItem value="legacy">Legacy</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  ),
};

function FillExample() {
  const [value, setValue] = useState<string[]>(['any']);
  return (
    <div className="w-72">
      <ToggleGroup
        fill
        variant="secondary"
        spacing={0}
        aria-label="Cards with"
        value={value}
        // One-of choice: pressing the pressed item again keeps it.
        onValueChange={(next) => (next.length > 0 ? setValue(next) : undefined)}
      >
        <ToggleGroupItem value="any">Any</ToggleGroupItem>
        <ToggleGroupItem value="all">All</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

/**
 * `fill`: the items share the container's width, and the pressed state is one indicator that slides
 * to the item picked (by pointer or keyboard). Reduced motion skips the slide.
 */
export const Fill: Story = {
  render: () => <FillExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('toolbar', { name: 'Cards with' });
    const any = canvas.getByRole('button', { name: 'Any' });
    const all = canvas.getByRole('button', { name: 'All' });
    const indicator = group.querySelector<HTMLElement>('[data-slot=toggle-group-indicator]');
    // Equal shares of the full width (items overlap their shared border by one pixel).
    await expect(
      Math.abs(any.getBoundingClientRect().width - all.getBoundingClientRect().width)
    ).toBeLessThanOrEqual(1);
    await expect(Math.round(group.getBoundingClientRect().width)).toBe(288);
    const left = () => indicator?.getBoundingClientRect().left ?? 0;
    await waitFor(() =>
      expect(Math.abs(left() - any.getBoundingClientRect().left)).toBeLessThanOrEqual(1)
    );
    // Attached, the indicator takes the pressed item's shape: rounded on the outer edge, square
    // where it meets the neighbour; and the pressed item lets the indicator's accent border show.
    const radius = (corner: 'borderTopLeftRadius' | 'borderTopRightRadius') =>
      indicator ? getComputedStyle(indicator)[corner] : '';
    await waitFor(() => expect(radius('borderTopRightRadius')).toBe('0px'));
    await expect(radius('borderTopLeftRadius')).not.toBe('0px');
    await expect(getComputedStyle(any).borderTopColor).toBe('rgba(0, 0, 0, 0)');
    await expect(
      group.querySelector('[data-slot=toggle-group-indicator-border]')
    ).toBeInTheDocument();

    await userEvent.click(all);
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() =>
      expect(Math.abs(left() - all.getBoundingClientRect().left)).toBeLessThanOrEqual(1)
    );
    await waitFor(() => expect(radius('borderTopLeftRadius')).toBe('0px'));

    // Keyboard: arrow back to Any and press it.
    await userEvent.keyboard('{ArrowLeft}{Enter}');
    await expect(any).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() =>
      expect(Math.abs(left() - any.getBoundingClientRect().left)).toBeLessThanOrEqual(1)
    );
    // Pressing the pressed item keeps the choice.
    await userEvent.click(any);
    await expect(any).toHaveAttribute('aria-pressed', 'true');
  },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <ToggleGroup variant="ghost" aria-label="Ghost group">
        <ToggleGroupItem value="a">Option A</ToggleGroupItem>
        <ToggleGroupItem value="b">Option B</ToggleGroupItem>
        <ToggleGroupItem value="c">Option C</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup variant="secondary" aria-label="Secondary group">
        <ToggleGroupItem value="a">Option A</ToggleGroupItem>
        <ToggleGroupItem value="b">Option B</ToggleGroupItem>
        <ToggleGroupItem value="c">Option C</ToggleGroupItem>
      </ToggleGroup>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <ToggleGroup key={size} size={size} aria-label={`Size ${size}`}>
          <ToggleGroupItem value="a">{size}</ToggleGroupItem>
          <ToggleGroupItem value="b">Option</ToggleGroupItem>
          <ToggleGroupItem value="c">Option</ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <ToggleGroup orientation="vertical" variant="secondary" spacing={0} aria-label="Deck sections">
      <ToggleGroupItem value="creatures">Creatures</ToggleGroupItem>
      <ToggleGroupItem value="spells">Spells</ToggleGroupItem>
      <ToggleGroupItem value="lands">Lands</ToggleGroupItem>
      <ToggleGroupItem value="sideboard">Sideboard</ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Multiple: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <p className="text-text-muted text-xs font-mono">
        Plusieurs valeurs actives simultanément (defaultValue tableau)
      </p>
      <ToggleGroup defaultValue={['u', 'r']} aria-label="Colors filter">
        <ToggleGroupItem value="w">White</ToggleGroupItem>
        <ToggleGroupItem value="u">Blue</ToggleGroupItem>
        <ToggleGroupItem value="b">Black</ToggleGroupItem>
        <ToggleGroupItem value="r">Red</ToggleGroupItem>
        <ToggleGroupItem value="g">Green</ToggleGroupItem>
      </ToggleGroup>
    </div>
  ),
};
