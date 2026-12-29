import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { CardFinishPicker } from './CardFinishPicker';

/** Stateful host so the toggle group reflects the current selection, as on the real page. */
function Controlled({
  wide = true,
  initial,
  onFinishesChange,
}: {
  wide?: boolean;
  initial?: string[];
  onFinishesChange?: (finishes: string[]) => void;
}) {
  const [finishes, setFinishes] = useState<string[]>(initial ?? []);
  return (
    <CardFinishPicker
      finishes={finishes}
      onFinishesChange={(next) => {
        onFinishesChange?.(next);
        setFinishes(next);
      }}
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardFinishPicker',
  component: CardFinishPicker,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { finishes: [], onFinishesChange: fn(), wide: true },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardFinishPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No finish pressed: every finish. */
export const Playground: Story = { render: () => <Controlled /> };

/** Two finishes pressed: cards in foil or etched. */
export const Selected: Story = { render: () => <Controlled initial={['foil', 'etched']} /> };

/** Narrow viewports: the same toggle group, sized up for the touch target. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled wide={false} />,
};

export const Interaction: Story = {
  args: { onFinishesChange: fn() },
  render: (args) => <Controlled onFinishesChange={args.onFinishesChange} />,
  // Finishes toggle by pointer and by keyboard; `aria-pressed` follows and several stay pressed
  // together. The group is one Tab stop with roving focus (arrows move, Enter/Space toggles).
  // There is no "All" item: un-pressing the last one goes back to every finish.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button', { name: 'All' })).toBeNull();
    const foil = canvas.getByRole('button', { name: 'Foil' });
    const etched = canvas.getByRole('button', { name: 'Etched' });

    // Pointer: clicking Foil commits it.
    await userEvent.click(foil);
    await expect(args.onFinishesChange).toHaveBeenLastCalledWith(['foil']);
    await expect(foil).toHaveAttribute('aria-pressed', 'true');

    // Keyboard: an arrow moves to the next item (roving tabindex), Enter adds it.
    await expect(foil).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(etched).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onFinishesChange).toHaveBeenLastCalledWith(['foil', 'etched']);
    await expect(foil).toHaveAttribute('aria-pressed', 'true');
    await expect(etched).toHaveAttribute('aria-pressed', 'true');

    // Un-pressing both goes back to every finish.
    await userEvent.click(foil);
    await userEvent.click(etched);
    await expect(args.onFinishesChange).toHaveBeenLastCalledWith([]);
    await expect(etched).toHaveAttribute('aria-pressed', 'false');
  },
};
