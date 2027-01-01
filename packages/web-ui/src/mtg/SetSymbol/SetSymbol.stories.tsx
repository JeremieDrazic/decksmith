import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { Text } from '../../typography/Text';
import { SetSymbol, type SetSymbolIcon } from './SetSymbol';

/** A ring: the inner circle is a hole only under the even-odd rule. */
const RING: SetSymbolIcon = {
  viewBox: '0 0 32 32',
  paths: [
    {
      d: 'M16 2a14 14 0 1 0 0 28a14 14 0 1 0 0-28zM16 9a7 7 0 1 1 0 14a7 7 0 1 1 0-14z',
      evenOdd: true,
    },
  ],
};

/** A wide symbol (2:1), to show it is centred in its square. */
const WIDE: SetSymbolIcon = {
  viewBox: '0 0 64 32',
  paths: [
    { d: 'M2 30L18 2L34 30z', evenOdd: false },
    { d: 'M30 30L46 2L62 30z', evenOdd: false },
  ],
};

const SIZES = ['xs', 'sm', 'md', 'lg'] as const;

const meta = {
  title: 'Components/MTG/SetSymbol',
  component: SetSymbol,
  parameters: { layout: 'centered' },
  args: { icon: RING, code: 'dsk', size: 'lg', label: 'Duskmourn: House of Horror' },
} satisfies Meta<typeof SetSymbol>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const symbol = within(canvasElement).getByRole('img', { name: 'Duskmourn: House of Horror' });
    await expect(symbol.tagName.toLowerCase()).toBe('svg');
  },
};

/** The even-odd rule keeps the ring's hole; the paths fill with the text colour. */
export const EvenOdd: Story = {
  args: { label: undefined },
  render: (args) => (
    <span className="text-accent-text">
      <SetSymbol {...args} />
    </span>
  ),
  play: async ({ canvasElement }) => {
    const path = canvasElement.querySelector('[data-slot=set-symbol] path');
    await expect(path).toHaveAttribute('fill-rule', 'evenodd');
    await expect(path).toHaveAttribute('fill', 'currentColor');
    // Decorative without a label: hidden from assistive technology.
    await expect(canvasElement.querySelector('[data-slot=set-symbol]')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
  },
};

/** A symbol of any aspect ratio sits centred in the same square, so a column lines up. */
export const WideSymbol: Story = {
  args: { icon: WIDE, code: 'mh3', label: 'Modern Horizons 3' },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('img').getBoundingClientRect();
    await expect(box.width).toBe(box.height);
  },
};

/** No symbol known: the set code, uppercased, keeps its accessible name. */
export const Fallback: Story = {
  args: { icon: null, code: 'lea', label: 'Limited Edition Alpha' },
  play: async ({ canvasElement }) => {
    const fallback = within(canvasElement).getByRole('img', { name: 'Limited Edition Alpha' });
    await expect(fallback).toHaveTextContent('LEA');
    // Same square as a symbol, so a list of sets stays aligned.
    const box = fallback.getBoundingClientRect();
    await expect(box.width).toBe(box.height);
  },
};

/**
 * The symbol is being fetched: the same square, empty, with its accessible name already there.
 * The code is not shown in the meantime.
 */
export const Pending: Story = {
  args: { icon: null, pending: true, code: 'dsk' },
  play: async ({ canvasElement }) => {
    const square = within(canvasElement).getByRole('img', { name: 'Duskmourn: House of Horror' });
    await expect(square).toBeEmptyDOMElement();
    await expect(square).not.toHaveTextContent('DSK');
    const box = square.getBoundingClientRect();
    await expect(box.width).toBe(box.height);
    await expect(box.width).toBeGreaterThan(0);
  },
};

/** Once the symbol is there it is drawn, whatever `pending` still says. */
export const PendingWithSymbol: Story = {
  args: { pending: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-slot=set-symbol] path')).not.toBeNull();
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <SetSymbol icon={RING} code="dsk" size={size} />
          <SetSymbol icon={null} code="dsk" size={size} />
          <Text size="xs" tone="muted" mono>
            {size}
          </Text>
        </div>
      ))}
    </div>
  ),
};

/** Beside a set name, as in the edition picker: decorative, the name carries the meaning. */
export const InList: Story = {
  render: () => (
    <ul className="flex flex-col gap-2 text-text">
      {[
        { code: 'dsk', name: 'Duskmourn: House of Horror', icon: RING },
        { code: 'mh3', name: 'Modern Horizons 3', icon: WIDE },
        { code: 'lea', name: 'Limited Edition Alpha', icon: null },
      ].map((set) => (
        <li key={set.code} className="flex items-center gap-2">
          <SetSymbol icon={set.icon} code={set.code} size="sm" />
          <Text size="sm">{set.name}</Text>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryAllByRole('img')).toHaveLength(0);
    await expect(within(canvasElement).getByText('Modern Horizons 3')).toBeVisible();
  },
};
