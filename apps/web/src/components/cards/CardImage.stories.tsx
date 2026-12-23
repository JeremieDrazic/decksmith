import type { Meta, StoryObj } from '@storybook/react-vite';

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

export const Playground: Story = {};

export const MissingImage: Story = { args: { imageUrl: null } };
