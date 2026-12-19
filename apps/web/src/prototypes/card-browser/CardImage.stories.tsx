import type { Meta, StoryObj } from '@storybook/react-vite';
import { CardImage } from './CardImage';
import { withCardPreview, cardFixture } from './CardDetail.stories';
const meta = {
  title: 'Screens/Card browser/Compositions/Result image',
  component: CardImage,
  decorators: [withCardPreview],
  args: { card: cardFixture, className: 'w-32' },
} satisfies Meta<typeof CardImage>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Loading: Story = { args: { loading: true } };
export const Missing: Story = { args: { card: { ...cardFixture, imageUrl: null } } };
