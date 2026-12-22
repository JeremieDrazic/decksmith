import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserSortControl } from './BrowserSortControl';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserSortControl',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => <BrowserSortControl model={model} />}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /Trier les cartes/ });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Trier les cartes' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Prix' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"sort":"price"');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
export const Mobile: Story = {
  ...Playground,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
