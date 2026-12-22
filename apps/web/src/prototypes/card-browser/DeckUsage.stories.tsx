import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { DeckUsage } from './DeckUsage';
import { withCardPreview, cardFixture } from './CardDetail.stories';
const meta = {
  title: 'Screens/Card browser/Compositions/Deck usage',
  component: DeckUsage,
  decorators: [withCardPreview],
  args: { card: cardFixture },
} satisfies Meta<typeof DeckUsage>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button');
    await userEvent.click(trigger);
    const dialog = await within(document.body).findByRole('dialog');
    await waitFor(async () => {
      await expect(within(dialog).getByText(cardFixture.decks[0]?.name ?? '')).toBeVisible();
    });
    await userEvent.keyboard('{Escape}');
    await waitFor(async () => {
      await expect(trigger).toHaveFocus();
    });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(async () => {
      await expect(within(document.body).getByRole('dialog')).toBeVisible();
    });
    await userEvent.keyboard('{Escape}');
  },
};
export const Empty: Story = { args: { card: { ...cardFixture, decks: [] } } };
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
