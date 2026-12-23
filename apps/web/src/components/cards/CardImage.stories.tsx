import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import '../../i18n';
import { CardImage } from './CardImage';
import { SAMPLE_CARDS } from './card-sample.fixture';

const meta = {
  title: 'Components/Cards/CardImage',
  component: CardImage,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { imageUrl: SAMPLE_CARDS.bolt.imageUrl, className: 'rounded-surface shadow-card-rest' },
  decorators: [
    (Story) => (
      <div className="w-44">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardImage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  // Decorative image (empty alt), so query the element directly rather than by role.
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector('img');
    if (img === null) {
      throw new Error('expected an image');
    }
    await expect(img).toHaveAttribute('loading', 'lazy');
    await expect(img).toHaveAttribute('alt', '');
  },
};

export const MissingImage: Story = {
  args: { imageUrl: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // No <img>, but the cell geometry is kept and the "no image" text is shown.
    await expect(canvasElement.querySelector('img')).toBeNull();
    await expect(canvas.getByText('Image unavailable')).toBeInTheDocument();
  },
};

/** The likely LCP image (the first result) loads eagerly at high fetch priority. */
export const Priority: Story = {
  args: { priority: true },
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector('img');
    if (img === null) {
      throw new Error('expected an image');
    }
    await expect(img).toHaveAttribute('loading', 'eager');
    await expect(img).toHaveAttribute('fetchpriority', 'high');
  },
};
