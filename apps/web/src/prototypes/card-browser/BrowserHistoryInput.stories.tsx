import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { InputGroup } from '@decksmith/web-ui';
import { BrowserSearchHistory } from './BrowserSearchHistory';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserHistoryInput',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => (
        <InputGroup ref={model.recentAnchor} className="h-auto">
          <BrowserSearchHistory model={model} />
        </InputGroup>
      )}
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
    await userEvent.type(input, 'Birds');
    await expect(input).toHaveValue('Birds');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"query":"Birds"');
  },
};

export const Mobile: Story = {
  ...Playground,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
