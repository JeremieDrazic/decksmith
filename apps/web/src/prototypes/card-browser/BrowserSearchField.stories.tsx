import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserSearchField } from './BrowserSearchField';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserSearchField',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => <BrowserSearchField model={model} />}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Rechercher des cartes' });
    await userEvent.click(input);
    await userEvent.type(input, 'Sol Ring');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"query":"Sol Ring"');
    await userEvent.click(canvas.getByRole('button', { name: 'Effacer la recherche' }));
    await expect(input).toHaveValue('');
  },
};
export const Mobile: Story = {
  ...Playground,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
