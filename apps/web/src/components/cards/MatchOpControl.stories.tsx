import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import type { MatchOp } from '@decksmith/schema/card/search';

import '../../i18n';
import { MatchOpControl } from './MatchOpControl';

/** Stateful host, as a field's label row holds it. */
function Controlled({
  defaultOp = 'or',
  onOpChange,
}: {
  defaultOp?: MatchOp;
  onOpChange?: (op: MatchOp) => void;
}) {
  const [op, setOp] = useState<MatchOp | undefined>();
  return (
    <MatchOpControl
      op={op}
      defaultOp={defaultOp}
      onOpChange={(next) => {
        onOpChange?.(next);
        setOp(next);
      }}
      label="Keyword match"
      description="Matches cards with any or all of the selected keywords."
    />
  );
}

const meta = {
  title: 'Components/Cards/MatchOpControl',
  component: MatchOpControl,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    op: undefined,
    defaultOp: 'or',
    onOpChange: fn(),
    label: 'Keyword match',
    description: 'Matches cards with any or all of the selected keywords.',
  },
} satisfies Meta<typeof MatchOpControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

/** A filter whose default is All (card type): undefined reads as All. */
export const DefaultAll: Story = {
  render: () => <Controlled defaultOp="and" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  },
};

export const Interaction: Story = {
  args: { onOpChange: fn() },
  render: (args) => <Controlled onOpChange={args.onOpChange} />,
  // Named and described for a screen reader; pointer and keyboard switch it; pressing the chosen
  // item again keeps it (a one-of choice never empties).
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('toolbar', { name: 'Keyword match' });
    await expect(group).toHaveAccessibleDescription(
      'Matches cards with any or all of the selected keywords.'
    );
    const any = within(group).getByRole('button', { name: 'Any' });
    const all = within(group).getByRole('button', { name: 'All' });
    await expect(any).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(all);
    await expect(args.onOpChange).toHaveBeenLastCalledWith('and');
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(all);
    await expect(all).toHaveAttribute('aria-pressed', 'true');

    await userEvent.keyboard('{ArrowLeft}{Enter}');
    await expect(args.onOpChange).toHaveBeenLastCalledWith('or');
    await expect(any).toHaveAttribute('aria-pressed', 'true');
  },
};
