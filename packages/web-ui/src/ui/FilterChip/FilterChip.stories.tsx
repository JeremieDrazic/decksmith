import type { Meta, StoryObj } from '@storybook/react-vite';
import { Gem } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { ManaSymbol } from '../../mtg/ManaSymbol';
import { FilterChip } from './FilterChip';

const meta = {
  title: 'Components/UI/FilterChip',
  component: FilterChip,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    criterion: 'Rarity:',
    value: 'Rare',
    size: 'sm',
    icon: <Gem className="text-rarity-rare" />,
    editLabel: 'Edit Rarity: Rare',
    editorTitle: 'Edit Rarity',
    editor: <p>The rarity control</p>,
    closeLabel: 'Close',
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

/** The bar's control size: 32 / 36 / 44px, the cross as tall as the chip. */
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
      await expect(remove.getBoundingClientRect().height).toBe(height);
      await expect(remove.getBoundingClientRect().width).toBe(height);
    }
  },
};

/** An icon only where it means something: a mana pip, a gem in the rarity's colour. */
export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      <FilterChip
        {...args}
        criterion="Color:"
        value="Blue"
        icon={undefined}
        symbol={<ManaSymbol symbol="U" size="xs" />}
        editLabel="Edit Color: Blue"
        removeLabel="Remove Color: Blue"
      />
      {(['common', 'uncommon', 'rare', 'mythic', 'special', 'bonus'] as const).map((rarity) => (
        <FilterChip
          {...args}
          key={rarity}
          value={rarity}
          icon={<Gem className={`text-rarity-${rarity}`} />}
          editLabel={`Edit Rarity: ${rarity}`}
          removeLabel={`Remove Rarity: ${rarity}`}
        />
      ))}
      <FilterChip
        {...args}
        criterion="Format:"
        value="Commander"
        icon={undefined}
        editLabel="Edit Format: Commander"
        removeLabel="Remove Format: Commander"
      />
    </div>
  ),
};

/**
 * A colour filter's chip takes its mana colour as an outline (`manaTone`), at ≥ 3:1 in both themes;
 * every other filter keeps the accent outline.
 */
export const ManaTones: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {(
        [
          ['W', 'White'],
          ['U', 'Blue'],
          ['B', 'Black'],
          ['R', 'Red'],
          ['G', 'Green'],
          ['C', 'Colorless'],
        ] as const
      ).map(([symbol, name]) => (
        <FilterChip
          {...args}
          key={symbol}
          criterion="Color:"
          value={name}
          icon={undefined}
          symbol={<ManaSymbol symbol={symbol} size="xs" />}
          manaTone={symbol}
          editLabel={`Edit Color: ${name}`}
          removeLabel={`Remove Color: ${name}`}
        />
      ))}
    </div>
  ),
};

/**
 * The chip opens its own editor anchored to it: focus moves in, Escape closes and focus returns to
 * the chip. The cross removes only this filter, by pointer or keyboard.
 */
export const EditAndRemove: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const edit = canvas.getByRole('button', { name: 'Edit Rarity: Rare' });
    const remove = canvas.getByRole('button', { name: 'Remove Rarity: Rare' });
    await userEvent.tab();
    await expect(edit).toHaveFocus();
    await userEvent.tab();
    await expect(remove).toHaveFocus();

    await expect(edit).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(edit).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(edit);
    const dialog = await page.findByRole('dialog', { name: 'Edit Rarity' });
    await waitFor(() => expect(within(dialog).getByText('The rarity control')).toBeVisible());
    await expect(edit).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(edit).toHaveFocus();
    await expect(args.onRemove).not.toHaveBeenCalled();

    await userEvent.click(remove);
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    remove.focus();
    await userEvent.keyboard(' ');
    await expect(args.onRemove).toHaveBeenCalledTimes(2);
  },
};

/** A long value truncates in a narrow bar; the criterion and the cross stay whole. */
export const LongContent: Story = {
  args: {
    criterion: 'Edition:',
    value: 'Outlaws of Thunder Junction: The Big Score',
    icon: undefined,
    editLabel: 'Edit Edition',
    removeLabel: 'Remove Edition',
  },
  render: (args) => (
    <div className="w-56">
      <FilterChip {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.w-56')?.getBoundingClientRect();
    const remove = within(canvasElement).getByRole('button', { name: 'Remove Edition' });
    await expect(remove.getBoundingClientRect().right).toBeLessThanOrEqual((box?.right ?? 0) + 0.5);
  },
};

/** Phone: 44px, and the editor opens as a bottom sheet. */
export const Mobile: Story = {
  args: { size: 'lg', sheet: true },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    const edit = within(canvasElement).getByRole('button', { name: 'Edit Rarity: Rare' });
    await expect(edit).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(edit).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(edit);
    const dialog = await page.findByRole('dialog', { name: 'Edit Rarity' });
    await waitFor(() => expect(within(dialog).getByText('The rarity control')).toBeVisible());
    await expect(edit).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(edit).toHaveFocus();
  },
};
