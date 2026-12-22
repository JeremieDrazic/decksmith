import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserResultsToolbar } from './BrowserResultsToolbar';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserResultsToolbar',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => <BrowserResultsToolbar model={model} />}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole('button', { name: 'Liste' });
    await userEvent.click(list);
    await expect(list).toHaveAttribute('aria-pressed', 'true');
    const table = canvas.getByRole('button', { name: 'Tableau' });
    table.focus();
    await userEvent.keyboard(' ');
    await expect(table).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"view":"table"');
    await expect(
      canvas.queryByRole('button', { name: 'Trier les cartes' })
    ).not.toBeInTheDocument();
  },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.queryByRole('toolbar', { name: 'Mode de visualisation' })
    ).not.toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: /Trier les cartes.*Croissant/ })
    ).toBeInTheDocument();
  },
};
