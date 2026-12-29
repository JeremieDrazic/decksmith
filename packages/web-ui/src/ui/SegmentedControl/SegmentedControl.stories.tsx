import type { Meta, StoryObj } from '@storybook/react-vite';
import { LayoutGrid, List } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Field, FieldLabel } from '../Field/Field';
import { SegmentedControl, type SegmentedOption } from './SegmentedControl';

type Op = 'or' | 'and';
const MATCH: SegmentedOption<Op>[] = [
  { value: 'or', label: 'Any' },
  { value: 'and', label: 'All' },
];

function Controlled({
  initial = 'or',
  onValueChange,
  ...props
}: {
  initial?: Op;
  onValueChange?: (value: Op) => void;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}) {
  const [value, setValue] = useState<Op>(initial);
  return (
    <SegmentedControl
      aria-label="Match keywords"
      value={value}
      options={MATCH}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
      {...props}
    />
  );
}

const meta = {
  title: 'Components/UI/SegmentedControl',
  component: Controlled,
  parameters: { layout: 'padded' },
  args: { onValueChange: fn() },
} satisfies Meta<typeof Controlled>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A radio group drawn as one track. Pointer and arrow keys both choose; the chosen segment carries
 * `aria-checked`, and pressing it again changes nothing (there is no empty state).
 */
export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup', { name: 'Match keywords' });
    const any = within(group).getByRole('radio', { name: 'Any' });
    const all = within(group).getByRole('radio', { name: 'All' });
    await expect(any).toHaveAttribute('aria-checked', 'true');

    // Pointer.
    await userEvent.click(all);
    await expect(all).toHaveAttribute('aria-checked', 'true');
    await expect(any).toHaveAttribute('aria-checked', 'false');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('and');

    // Pressing the chosen segment is a no-op.
    await userEvent.click(all);
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);

    // Keyboard: arrows move and select; only the chosen segment is tabbable.
    await expect(all).toHaveAttribute('tabindex', '0');
    await expect(any).toHaveAttribute('tabindex', '-1');
    all.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(any).toHaveFocus();
    await expect(any).toHaveAttribute('aria-checked', 'true');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('or');
  },
};

/** Disabled: no segment can be chosen, by pointer or keyboard, and no callback fires. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const all = canvas.getByRole('radio', { name: 'All' });
    await expect(all).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(all);
    await expect(all).toHaveAttribute('aria-checked', 'false');
    // Keyboard: the group stays reachable (Base UI's focusable-disabled pattern, so a screen reader
    // still finds it and hears "dimmed"), but the arrows change nothing.
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'Any' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(all).toHaveAttribute('aria-checked', 'false');
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** One `size` is one height: the track sits on the shared control scale (32 / 36 / 44px). */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-3">
      <Controlled {...args} size="sm" />
      <Controlled {...args} size="md" />
      <Controlled {...args} size="lg" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const groups = within(canvasElement).getAllByRole('radiogroup');
    const heights = groups.map((group) => group.getBoundingClientRect().height);
    await expect(heights).toEqual([32, 36, 44]);
  },
};

function ViewSwitch() {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  return (
    <SegmentedControl
      aria-label="View"
      value={view}
      onValueChange={setView}
      options={[
        { value: 'grid', label: 'Grid', icon: <LayoutGrid aria-hidden="true" /> },
        { value: 'list', label: 'List', icon: <List aria-hidden="true" /> },
      ]}
    />
  );
}

/** Segments with a leading icon, as the result view mode will use. Each keeps a visible label. */
export const WithIcons: Story = {
  render: () => <ViewSwitch />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'List' }));
    await expect(canvas.getByRole('radio', { name: 'List' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
  },
};

/** Phone width: the `lg` track is 44px tall, so each segment stays well past the 24px target. */
export const Mobile: Story = {
  args: { size: 'lg' },
  globals: { viewport: { value: 'mobile', isRotated: false } },
  play: async ({ canvasElement }) => {
    const radio = within(canvasElement).getByRole('radio', { name: 'Any' });
    await expect(radio.getBoundingClientRect().height).toBeGreaterThanOrEqual(38);
  },
};

/**
 * Inside a Field with its own label (a filter row, or a popup portalled from one): the group and
 * each segment keep their own names, not the Field's. Regression from the picker popup header.
 */
export const InsideField: Story = {
  render: (args) => (
    <Field className="gap-2">
      <FieldLabel variant="body" htmlFor="keyword-field">
        Keyword
      </FieldLabel>
      <input id="keyword-field" className="sr-only" />
      <Controlled {...args} />
    </Field>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup', { name: 'Match keywords' });
    await expect(within(group).getByRole('radio', { name: 'Any' })).toBeInTheDocument();
    await expect(within(group).getByRole('radio', { name: 'All' })).toBeInTheDocument();
  },
};

export const Light: Story = { globals: { theme: 'light' }, play: Playground.play };
