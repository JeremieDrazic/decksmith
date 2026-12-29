import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { SuggestionChips } from './SuggestionChips';

const OPTIONS = [
  { value: 'Flying', label: 'Flying' },
  { value: 'Trample', label: 'Trample' },
  { value: 'Deathtouch', label: 'Deathtouch' },
];

const meta = {
  title: 'Components/UI/SuggestionChips',
  component: SuggestionChips,
  parameters: { layout: 'padded' },
  args: { label: 'Suggestions · Keyword', options: OPTIONS, onPick: fn(), size: 'sm' },
} satisfies Meta<typeof SuggestionChips>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pointer and keyboard both pick; the group is named. */
export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: 'Suggestions · Keyword' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Trample' }));
    await expect(args.onPick).toHaveBeenLastCalledWith('Trample');
    canvas.getByRole('button', { name: 'Deathtouch' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPick).toHaveBeenLastCalledWith('Deathtouch');
  },
};

function PickingHost() {
  const [picked, setPicked] = useState<string[]>([]);
  const field = useRef<HTMLInputElement>(null);
  return (
    <div className="grid gap-1.5">
      <input ref={field} aria-label="Keyword" readOnly value={picked.join(', ')} />
      <SuggestionChips
        label="Suggestions · Keyword"
        options={OPTIONS.filter((option) => !picked.includes(option.value))}
        onPick={(value) => setPicked([...picked, value])}
        onEmptied={() => field.current?.focus()}
        size="sm"
      />
    </div>
  );
}

/** A picked suggestion leaves the row and focus moves on; once all are picked, the group is gone. */
export const PickAll: Story = {
  render: () => <PickingHost />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Flying' }));
    await expect(canvas.queryByRole('button', { name: 'Flying' })).not.toBeInTheDocument();
    // Focus moves to the neighbour, so the keyboard can go on picking.
    await expect(canvas.getByRole('button', { name: 'Trample' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { name: 'Deathtouch' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('group')).not.toBeInTheDocument();
    // The last pick hands focus to `onEmptied` (the field).
    await expect(canvas.getByRole('textbox', { name: 'Keyword' })).toHaveFocus();
  },
};

/** Nothing left to suggest: renders nothing. */
export const Empty: Story = {
  args: { options: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('group')).not.toBeInTheDocument();
  },
};

/** The field's size: 32 / 36 / 44px. */
export const Sizes: Story = {
  render: (args) => (
    <div className="grid gap-3">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <SuggestionChips
          {...args}
          key={size}
          size={size}
          label={`Suggestions ${size}`}
          options={[{ value: size, label: `Flying ${size}` }]}
        />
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
      const chip = canvas.getByRole('button', { name: `Flying ${size}` });
      await expect(chip.getBoundingClientRect().height).toBe(height);
    }
  },
};

/** Phone width: the field is `lg`, so each chip is a 44px touch target. */
export const Mobile: Story = {
  args: { size: 'lg' },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByRole('button', { name: 'Flying' });
    await expect(chip.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  },
};
