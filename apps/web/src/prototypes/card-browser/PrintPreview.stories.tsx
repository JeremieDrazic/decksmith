import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { PrintPreview } from './PrintPreview';
import { withCardPreview, cardFixture } from './CardDetail.stories';
const meta = {
  title: 'Screens/Card browser/Compositions/Print zoom',
  component: PrintPreview,
  decorators: [withCardPreview],
  args: {
    src: cardFixture.imageUrl ?? '',
    label: 'Zoom ' + cardFixture.name,
    children: <img src={cardFixture.imageUrl ?? ''} alt="" className="w-32" />,
  },
} satisfies Meta<typeof PrintPreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button');
    await userEvent.click(trigger);
    const dialog = await within(document.body).findByRole('dialog');
    await expect(
      within(dialog).getByRole('img', { name: 'Zoom ' + cardFixture.name })
    ).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(async () => {
      await expect(trigger).toHaveFocus();
    });
    await userEvent.keyboard('{Enter}');
    await expect(await within(document.body).findByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
  },
};
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
