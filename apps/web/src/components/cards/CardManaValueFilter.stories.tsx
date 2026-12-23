import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import '../../i18n';
import { CardManaValueFilter } from './CardManaValueFilter';

type ManaRange = { cmcMin?: number; cmcMax?: number };

/** Stateful host so the operator and value compose and the control reflects the result. */
function Controlled({ wide = true, initial }: { wide?: boolean; initial?: ManaRange }) {
  const [range, setRange] = useState<ManaRange>(initial ?? {});
  return (
    <CardManaValueFilter
      cmcMin={range.cmcMin}
      cmcMax={range.cmcMax}
      onChange={setRange}
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardManaValueFilter',
  component: CardManaValueFilter,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { cmcMin: undefined, cmcMax: undefined, onChange: fn(), wide: true },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardManaValueFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

/** Exactly N (cmcMin === cmcMax). */
export const ExactValue: Story = {
  render: () => <Controlled initial={{ cmcMin: 3, cmcMax: 3 }} />,
};

/** At least N (only cmcMin). */
export const AtLeast: Story = { render: () => <Controlled initial={{ cmcMin: 4 }} /> };

/** At most N (only cmcMax). */
export const AtMost: Story = { render: () => <Controlled initial={{ cmcMax: 2 }} /> };

/** Narrow viewports: the operator becomes a full-width toggle group. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled wide={false} />,
};

export const Interaction: Story = {
  args: { onChange: fn() },
  // Wide: the operator is a Select (pointer) and the value is a NumberField (keyboard +
  // the increment button). Each change commits the inclusive bounds the API consumes.
  render: function Render(args) {
    const [range, setRange] = useState<ManaRange>({});
    return (
      <CardManaValueFilter
        wide
        cmcMin={range.cmcMin}
        cmcMax={range.cmcMax}
        onChange={(next) => {
          args.onChange(next);
          setRange(next);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const operator = canvas.getByRole('combobox', { name: /mana comparison/i });
    await expect(operator).toHaveTextContent('Exactly');

    // Typing a value commits it as an exact bound (the default operator).
    const input = canvas.getByRole('textbox', { name: 'Mana value' });
    await userEvent.click(input);
    await userEvent.type(input, '3');
    await expect(args.onChange).toHaveBeenLastCalledWith({ cmcMin: 3, cmcMax: 3 });

    // Switching the operator by pointer recommits the same value as a lower bound only.
    await userEvent.click(operator);
    await userEvent.click(await body.findByRole('option', { name: 'At least' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({ cmcMin: 3 });
    await waitFor(() => expect(operator).toHaveTextContent('At least'));

    // Keyboard increment raises the bound; the operator (now ≥) is kept.
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}');
    await expect(args.onChange).toHaveBeenLastCalledWith({ cmcMin: 4 });

    // Clearing the value removes the filter entirely.
    await userEvent.clear(input);
    await expect(args.onChange).toHaveBeenLastCalledWith({});
  },
};

export const MobileInteraction: Story = {
  args: { onChange: fn() },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  // Narrow: the operator is a toggle group, driven here by keyboard; the value stays a
  // NumberField. Changing the operator with a value set recommits the bounds.
  render: function Render(args) {
    const [range, setRange] = useState<ManaRange>({ cmcMin: 2, cmcMax: 2 });
    return (
      <CardManaValueFilter
        wide={false}
        cmcMin={range.cmcMin}
        cmcMax={range.cmcMax}
        onChange={(next) => {
          args.onChange(next);
          setRange(next);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    // Starts at "Exactly 2" (cmcMin === cmcMax).
    const atMost = canvas.getByRole('button', { name: 'At most' });
    await expect(canvas.getByRole('button', { name: 'Exactly' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Activate "At most" by keyboard → the exact value becomes an upper bound only.
    atMost.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith({ cmcMax: 2 });
    await waitFor(() => expect(atMost).toHaveAttribute('aria-pressed', 'true'));
  },
};
