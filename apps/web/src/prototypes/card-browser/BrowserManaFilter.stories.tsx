import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserManaFilter } from './BrowserManaFilter';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserManaFilter',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => <BrowserManaFilter filters={model.filters} onChange={model.setFilters} />}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Valeur de mana' });
    await userEvent.click(canvas.getByRole('button', { name: 'Augmenter la valeur de mana' }));
    await expect(input).toHaveValue('0');
    input.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(input).toHaveValue('1');
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"manaValue":"1"');
  },
};
export const Mobile: Story = {
  ...Playground,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
