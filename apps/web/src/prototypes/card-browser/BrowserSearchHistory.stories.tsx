import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { InputGroup } from '@decksmith/web-ui';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserSearchHistory } from './BrowserSearchHistory';

const meta = {
  title: 'Screens/Card browser/Search history',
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
    await userEvent.keyboard('{Enter}');
    await expect(input).toHaveValue('Birds');
    await userEvent.click(canvas.getByRole('button', { name: 'Effacer la recherche' }));
    await expect(input).toHaveValue('');
    const mobileTrigger = canvas.queryByRole('button', { name: 'Dernières recherches' });
    await userEvent.click(mobileTrigger ?? input);
    const recent = await screen.findByRole('button', { name: 'Birds' });
    await userEvent.click(recent);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(input).toHaveValue('Birds');
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"query":"Birds"');
  },
};
export const Mobile: Story = {
  ...Playground,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
