import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';

import { ConnectedSetSymbol } from './ConnectedSetSymbol';
import { withCardsApi } from './with-cards-api.fixture';

const meta = {
  title: 'Components/Cards/Connected/SetSymbol',
  component: ConnectedSetSymbol,
  decorators: [withCardsApi],
  parameters: { layout: 'centered', controls: { disable: true } },
  args: { code: 'fdn', version: '3f2a9c1b07de', size: 'lg' },
} satisfies Meta<typeof ConnectedSetSymbol>;

export default meta;
type Story = StoryObj<typeof meta>;

function symbolIn(canvasElement: HTMLElement): Element {
  const symbol = canvasElement.querySelector('[data-slot=set-symbol]');
  if (!symbol) throw new Error('No set symbol in the story');
  return symbol;
}

/** The symbol fetches its own drawing, then draws it in the colour of the text. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(symbolIn(canvasElement).querySelector('path')).not.toBeNull());
    await expect(symbolIn(canvasElement).querySelector('path')).toHaveAttribute(
      'fill',
      'currentColor'
    );
    // Decorative: the edition is named beside it.
    await expect(symbolIn(canvasElement)).toHaveAttribute('aria-hidden', 'true');
  },
};

/** An edition without a symbol asks for nothing and shows its code, at once. */
export const WithoutSymbol: Story = {
  args: { code: 'lea', version: null },
  play: async ({ canvasElement }) => {
    await expect(symbolIn(canvasElement)).toHaveTextContent('LEA');
    await expect(symbolIn(canvasElement)).not.toHaveAttribute('data-pending');
  },
};

/** Where the code is already written beside it, a symbol that cannot be drawn leaves nothing. */
export const WithoutFallback: Story = {
  args: { code: 'nodraw', fallback: 'none' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-slot=set-symbol]')).toBeNull());
  },
};

/** The drawing could not be fetched: the code takes its place, never an empty square. */
export const DrawingNotFetched: Story = {
  args: { code: 'nodraw' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(symbolIn(canvasElement)).toHaveTextContent('NODRAW'));
    await expect(symbolIn(canvasElement).querySelector('path')).toBeNull();
  },
};
