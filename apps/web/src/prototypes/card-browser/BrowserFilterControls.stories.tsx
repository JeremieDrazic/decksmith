import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserFilterControls } from './BrowserFilterControls';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserFilterControls',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => (
        <BrowserFilterControls filters={model.filters} onChange={model.setFilters} colorsOnly />
      )}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const blue = canvas.getByRole('button', { name: 'Bleu' });
    await userEvent.click(blue);
    await expect(blue).toHaveAttribute('aria-pressed', 'true');
    blue.focus();
    await userEvent.keyboard(' ');
    await expect(blue).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"colors":[]');
  },
};
export const Mobile: Story = {
  ...Playground,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

export const Rarity: Story = {
  render: () => (
    <BrowserCompositionFixture>
      {(model) => (
        <BrowserFilterControls filters={model.filters} onChange={model.setFilters} rarityOnly />
      )}
    </BrowserCompositionFixture>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('combobox', { name: 'Rareté' });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: 'Rare' }));
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"rarity":"rare"');
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await screen.findByRole('listbox');
    await userEvent.keyboard('{Home}{Enter}');
    await waitFor(() =>
      expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"rarity":""')
    );
  },
};
