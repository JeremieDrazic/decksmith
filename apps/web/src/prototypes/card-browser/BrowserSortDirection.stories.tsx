import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserSortDirection } from './BrowserSortDirection';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserSortDirection',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => <BrowserSortDirection model={model} />}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const descending = canvas.getByRole('button', { name: 'Décroissant' });
    await userEvent.click(descending);
    await expect(descending).toHaveAttribute('aria-pressed', 'true');
    const ascending = canvas.getByRole('button', { name: 'Croissant' });
    ascending.focus();
    await userEvent.keyboard(' ');
    await expect(ascending).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"descending":false');
  },
};

export const Mobile: Story = {
  ...Playground,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
