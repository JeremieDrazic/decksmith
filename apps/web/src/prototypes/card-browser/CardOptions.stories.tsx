import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { CardOptions } from './CardOptions';
import { withCardPreview, cardFixture } from './CardDetail.stories';
const meta = {
  title: 'Screens/Card browser/Compositions/Card options',
  component: CardOptions,
  decorators: [withCardPreview],
  args: { card: cardFixture, saved: false, onToggle: fn(), onSelect: fn() },
} satisfies Meta<typeof CardOptions>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button');
    await userEvent.click(trigger);
    const body = within(document.body);
    await userEvent.click(await body.findByRole('menuitem', { name: /mark for review/i }));
    await expect(args.onToggle).toHaveBeenCalledTimes(1);
    await waitFor(async () => {
      await expect(trigger).toHaveFocus();
    });
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{Escape}');
    // Focus returns after the menu's close transition, so wait for it (it flaked when asserted
    // at once, under the load of a full Storybook run).
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
};
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
export const Saved: Story = { args: { saved: true } };
