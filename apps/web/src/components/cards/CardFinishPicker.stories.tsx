import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import '../../i18n';
import { CardFinishPicker } from './CardFinishPicker';

/** Stateful host so the toggle group reflects the current selection, as on the real page. */
function Controlled({
  wide = true,
  initial,
  onFinishChange,
}: {
  wide?: boolean;
  initial?: string;
  onFinishChange?: (finish: string | undefined) => void;
}) {
  const [finish, setFinish] = useState<string | undefined>(initial);
  return (
    <CardFinishPicker
      finish={finish}
      onFinishChange={(next) => {
        onFinishChange?.(next);
        setFinish(next);
      }}
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardFinishPicker',
  component: CardFinishPicker,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { finish: undefined, onFinishChange: fn(), wide: true },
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

/** No finish selected — "All" is pressed. */
export const Playground: Story = { render: () => <Controlled /> };

/** A finish selected. */
export const Selected: Story = { render: () => <Controlled initial="foil" /> };

/** Narrow viewports: the same toggle group, sized up for the touch target. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled wide={false} />,
};

export const Interaction: Story = {
  args: { onFinishChange: fn() },
  render: (args) => <Controlled onFinishChange={args.onFinishChange} />,
  // A finish toggles by pointer and by keyboard; `aria-pressed` follows and selecting one
  // deselects the others (single-select). The group is one Tab stop with roving focus
  // (arrows move between options; Enter/Space activates). Clearing is the explicit "All"
  // option — proven by it becoming pressed again, not by asserting the undefined argument.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const all = canvas.getByRole('button', { name: 'All' });
    const foil = canvas.getByRole('button', { name: 'Foil' });
    const etched = canvas.getByRole('button', { name: 'Etched' });

    await expect(all).toHaveAttribute('aria-pressed', 'true');

    // Pointer: clicking Foil commits it and clears "All".
    await userEvent.click(foil);
    await expect(args.onFinishChange).toHaveBeenLastCalledWith('foil');
    await expect(foil).toHaveAttribute('aria-pressed', 'true');
    await expect(all).toHaveAttribute('aria-pressed', 'false');

    // Keyboard: focus is on the committed option; an arrow moves to the next (roving
    // tabindex, so the group is a single Tab stop), and Enter activates it.
    await expect(foil).toHaveFocus();
    await expect(foil).toHaveAttribute('tabindex', '0');
    await expect(all).toHaveAttribute('tabindex', '-1');
    await userEvent.keyboard('{ArrowRight}');
    await expect(etched).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onFinishChange).toHaveBeenLastCalledWith('etched');
    await expect(etched).toHaveAttribute('aria-pressed', 'true');
    await expect(foil).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(all);
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await expect(etched).toHaveAttribute('aria-pressed', 'false');
  },
};
