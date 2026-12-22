import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { CardCopyBadges } from './CardCopyBadges';
import { withCardPreview, cardFixture } from './CardDetail.stories';
const meta = {
  title: 'Screens/Card browser/Compositions/Copy indicators',
  component: CardCopyBadges,
  decorators: [withCardPreview],
  args: { card: { ...cardFixture, owned: 3, proxies: 2 } },
} satisfies Meta<typeof CardCopyBadges>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByText('3 originals')).toBeVisible();
    await expect(c.getByText('2 proxies')).toBeVisible();
  },
};
export const Empty: Story = { args: { card: { ...cardFixture, owned: 0, proxies: 0 } } };
export const Compact: Story = { args: { compact: true } };
