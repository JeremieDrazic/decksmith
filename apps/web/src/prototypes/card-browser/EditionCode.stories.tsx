import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { EditionCode } from './EditionCode';
import { withCardPreview, cardFixture } from './CardDetail.stories';
const meta = {
  title: 'Screens/Card browser/Compositions/Edition code',
  component: EditionCode,
  decorators: [withCardPreview],
  args: { card: cardFixture, loading: false },
} satisfies Meta<typeof EditionCode>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const trigger = c.getByRole('button');
    await userEvent.hover(trigger);
    await expect(await within(document.body).findByRole('tooltip')).toHaveTextContent(
      cardFixture.setName ?? ''
    );
    await userEvent.unhover(trigger);
    trigger.focus();
    await expect(await within(document.body).findByRole('tooltip')).toHaveTextContent(
      cardFixture.setName ?? ''
    );
  },
};
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
export const Loading: Story = { args: { loading: true } };
