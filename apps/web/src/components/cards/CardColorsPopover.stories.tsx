import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import type { Color } from '@decksmith/schema/primitives/enums';

import '../../i18n';
import { CardColorsPopover } from './CardColorsPopover';

/** Stateful host so the popover reflects the current selection. */
function Controlled({
  initial = [],
  onColorsChange,
}: {
  initial?: Color[];
  onColorsChange?: (colors: Color[]) => void;
}) {
  const [colors, setColors] = useState<Color[]>(initial);
  return (
    <CardColorsPopover
      colors={colors}
      onColorsChange={(next) => {
        setColors(next);
        onColorsChange?.(next);
      }}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardColorsPopover',
  component: CardColorsPopover,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { colors: [], onColorsChange: fn() },
  render: (args) => <Controlled onColorsChange={args.onColorsChange} />,
} satisfies Meta<typeof CardColorsPopover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The trigger's accessible name carries how many colours are selected. */
export const Selected: Story = {
  render: (args) => <Controlled initial={['W', 'U']} onColorsChange={args.onColorsChange} />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Colours, 2 selected' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

/**
 * Pointer: the trigger opens a dialog named "Colours", focus moves in, a colour toggles and the
 * callback receives the next selection, and the trigger's name follows. `Escape` closes and
 * returns focus to the trigger.
 */
export const Pointer: Story = {
  play: async ({ canvasElement, args }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = within(canvasElement).getByRole('button', { name: 'Colours' });

    await userEvent.click(trigger);
    const dialog = await body.findByRole('dialog', { name: 'Colours' });
    await waitFor(() => expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true));
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const white = within(dialog).getByRole('button', { name: 'White' });
    await userEvent.click(white);
    await expect(white).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onColorsChange).toHaveBeenLastCalledWith(['W']);
    await expect(trigger).toHaveAccessibleName('Colours, 1 selected');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** Keyboard: `Enter` opens from the trigger, `Space` toggles a colour, `Escape` closes. */
export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = within(canvasElement).getByRole('button', { name: 'Colours' });

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await body.findByRole('dialog', { name: 'Colours' });
    await waitFor(() => expect(dialog.contains(dialog.ownerDocument.activeElement)).toBe(true));

    const red = within(dialog).getByRole('button', { name: 'Red' });
    red.focus();
    await userEvent.keyboard(' ');
    await expect(red).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onColorsChange).toHaveBeenLastCalledWith(['R']);

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Light: Story = { globals: { theme: 'light' } };
