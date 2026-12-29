import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { ManaSymbol } from '../../mtg/ManaSymbol';
import { RarityBadge } from '../../mtg/RarityBadge';
import { FilterChip } from './FilterChip';

const meta = {
  title: 'Components/UI/FilterChip',
  component: FilterChip,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    criterion: 'Rarity:',
    value: 'Rare',
    size: 'sm',
    onOpen: fn(),
    onRemove: fn(),
    removeLabel: 'Remove Rarity: Rare',
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof FilterChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { controls: { disable: false } },
};

/** The bar's control size: 32 / 36 / 44px; the remove square is as tall as the chip. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <FilterChip {...args} key={size} size={size} removeLabel={`Remove ${size}`} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const [size, height] of [
      ['sm', 32],
      ['md', 36],
      ['lg', 44],
    ] as const) {
      const remove = canvas.getByRole('button', { name: `Remove ${size}` });
      await expect(
        remove.closest('[data-slot="filter-chip"]')?.getBoundingClientRect().height
      ).toBe(height);
      await expect(remove.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
      await expect(remove.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    }
  },
};

/** A leading icon only where it means something: a mana pip, a rarity glyph in its colour. */
export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      <FilterChip
        {...args}
        criterion="Colour:"
        value="Blue"
        icon={<ManaSymbol symbol="U" size="sm" />}
        removeLabel="Remove Colour: Blue"
      />
      {(['common', 'uncommon', 'rare', 'mythic', 'special', 'bonus'] as const).map((rarity) => (
        <FilterChip
          {...args}
          key={rarity}
          value={rarity}
          icon={<RarityBadge rarity={rarity} size="sm" aria-hidden="true" />}
          removeLabel={`Remove Rarity: ${rarity}`}
        />
      ))}
      <FilterChip {...args} criterion="Format:" value="Commander" removeLabel="Remove Format" />
    </div>
  ),
};

/** The text opens where the filter is edited; the cross removes only this filter. */
export const OpenAndRemove: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const open = canvas.getByRole('button', { name: 'Rarity: Rare' });
    const remove = canvas.getByRole('button', { name: 'Remove Rarity: Rare' });
    await expect(open).toHaveAttribute('aria-haspopup', 'dialog');
    // Tab order: the text, then its cross.
    await userEvent.tab();
    await expect(open).toHaveFocus();
    await userEvent.tab();
    await expect(remove).toHaveFocus();
    await userEvent.click(open);
    await expect(args.onOpen).toHaveBeenCalledTimes(1);
    await expect(args.onRemove).not.toHaveBeenCalled();
    open.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onOpen).toHaveBeenCalledTimes(2);

    await userEvent.click(remove);
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    remove.focus();
    await userEvent.keyboard(' ');
    await expect(args.onRemove).toHaveBeenCalledTimes(2);
    await expect(args.onOpen).toHaveBeenCalledTimes(2);
  },
};

/** Without `onOpen`, the text is not a button: only the cross acts. */
export const RemoveOnly: Story = {
  args: { onOpen: undefined },
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button');
    await expect(buttons).toHaveLength(1);
    await expect(buttons[0]).toHaveAccessibleName('Remove Rarity: Rare');
  },
};

/** A long value truncates inside a narrow bar; the cross stays visible and the full text is kept. */
export const LongContent: Story = {
  render: (args) => (
    <div className="w-56">
      <FilterChip
        {...args}
        criterion="Edition:"
        value="Outlaws of Thunder Junction: The Big Score"
        removeLabel="Remove Edition"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const open = canvas.getByRole('button', {
      name: 'Edition: Outlaws of Thunder Junction: The Big Score',
    });
    await expect(open).toHaveAttribute(
      'title',
      'Edition: Outlaws of Thunder Junction: The Big Score'
    );
    const box = canvasElement.querySelector('.w-56')?.getBoundingClientRect();
    const remove = canvas.getByRole('button', { name: 'Remove Edition' });
    await expect(remove.getBoundingClientRect().right).toBeLessThanOrEqual(box?.right ?? 0);
  },
};

/** Phone width: the bar is `lg`, 44px touch targets. */
export const Mobile: Story = {
  args: { size: 'lg' },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const remove = within(canvasElement).getByRole('button', { name: 'Remove Rarity: Rare' });
    await expect(remove.getBoundingClientRect().height).toBeGreaterThanOrEqual(42);
  },
};
