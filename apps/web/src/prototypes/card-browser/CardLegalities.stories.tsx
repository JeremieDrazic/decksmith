import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { CardLegalities } from './CardLegalities';
import { withCardPreview, cardFixture } from './CardDetail.stories';
const meta = {
  title: 'Screens/Card browser/Compositions/Format legalities',
  component: CardLegalities,
  decorators: [withCardPreview],
  args: { legalities: cardFixture.legalities },
} satisfies Meta<typeof CardLegalities>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const more = c.getByRole('button');
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(more);
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    more.focus();
    await userEvent.keyboard('{Enter}');
    await expect(more).toHaveAttribute('aria-expanded', 'false');
  },
};
export const Empty: Story = { args: { legalities: {} } };
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
