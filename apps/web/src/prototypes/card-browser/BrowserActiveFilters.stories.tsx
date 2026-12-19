import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserActiveFilters } from './BrowserActiveFilters';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserActiveFilters',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => (
        <>
          <button
            type="button"
            onClick={() => model.setFilters({ ...model.filters, colors: ['U'], rarity: 'rare' })}
          >
            Apply criteria
          </button>
          <BrowserActiveFilters model={model} />
        </>
      )}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Apply criteria' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Retirer le filtre Bleu' }));
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"colors":[]');
    const reset = canvas.getByRole('button', { name: 'Réinitialiser' });
    reset.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"rarity":""');
    await expect(canvas.queryByRole('button', { name: 'Réinitialiser' })).not.toBeInTheDocument();
  },
};
