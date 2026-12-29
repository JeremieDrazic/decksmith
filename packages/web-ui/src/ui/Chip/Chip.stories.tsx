import type { Meta, StoryObj } from '@storybook/react-vite';
import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Chip, type ChipProps } from './Chip';

const meta = {
  title: 'Components/UI/Chip',
  component: Chip,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    children: 'Creature',
    tone: 'default',
    size: 'md',
    onRemove: fn(),
    removeLabel: 'Remove Creature',
  },
  argTypes: {
    tone: { control: 'select', options: ['default', 'accent'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { controls: { disable: false } },
};

/** The chip follows its field's size: 24 / 28 / 32px, with a 24px remove target at every size. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Chip {...args} key={size} size={size} removeLabel={`Remove Creature ${size}`}>
          Creature
        </Chip>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const [size, height] of [
      ['sm', 24],
      ['md', 28],
      ['lg', 32],
    ] as const) {
      const remove = canvas.getByRole('button', { name: `Remove Creature ${size}` });
      await expect(remove.closest('[data-slot="chip"]')?.getBoundingClientRect().height).toBe(
        height
      );
      await expect(remove.getBoundingClientRect().width).toBe(24);
      await expect(remove.getBoundingClientRect().height).toBe(24);
    }
  },
};

export const Tones: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Chip {...args} tone="default" removeLabel="Remove Foundations" icon={<BookOpen />}>
        Foundations
      </Chip>
      <Chip {...args} tone="accent">
        Creature
      </Chip>
    </div>
  ),
};

/** Pointer and keyboard both remove the value; the button is named after it. */
function RemovingDemo(args: ChipProps) {
  const [values, setValues] = useState(['Legendary', 'Creature']);
  return (
    <div className="flex items-center gap-2">
      {values.map((value) => (
        <Chip
          {...args}
          key={value}
          removeLabel={`Remove ${value}`}
          onRemove={() => {
            args.onRemove();
            setValues((current) => current.filter((item) => item !== value));
          }}
        >
          {value}
        </Chip>
      ))}
    </div>
  );
}

export const Removing: Story = {
  render: (args) => <RemovingDemo {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Legendary' }));
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    await expect(canvas.queryByText('Legendary')).not.toBeInTheDocument();
    const remove = canvas.getByRole('button', { name: 'Remove Creature' });
    remove.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onRemove).toHaveBeenCalledTimes(2);
    await expect(canvas.queryByText('Creature')).not.toBeInTheDocument();
  },
};

/** A disabled field: the remove button is dimmed and does nothing. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvasElement }) => {
    const remove = within(canvasElement).getByRole('button', { name: 'Remove Creature' });
    await expect(remove).toBeDisabled();
    await userEvent.click(remove, { pointerEventsCheck: 0 });
    await expect(args.onRemove).not.toHaveBeenCalled();
  },
};

/** A long value truncates; its remove button stays visible. */
export const LongContent: Story = {
  render: (args) => (
    <div className="w-48">
      <Chip {...args} removeLabel="Remove Outlaws of Thunder Junction: The Big Score">
        Outlaws of Thunder Junction: The Big Score
      </Chip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const remove = within(canvasElement).getByRole('button', {
      name: 'Remove Outlaws of Thunder Junction: The Big Score',
    });
    const chip = remove.closest('[data-slot="chip"]');
    await expect(chip?.getBoundingClientRect().right).toBeLessThanOrEqual(
      canvasElement.querySelector('.w-48')?.getBoundingClientRect().right ?? 0
    );
    await expect(remove.getBoundingClientRect().width).toBe(24);
  },
};
