import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserAdvancedFilters } from './BrowserAdvancedFilters';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserAdvancedFilters',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => <BrowserAdvancedFilters filters={model.filters} onChange={model.setFilters} />}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Plus de critères' });
    await userEvent.click(trigger);
    const edition = await canvas.findByRole('combobox', { name: 'Édition' });
    await userEvent.click(edition);
    await waitFor(() =>
      expect(
        within(document.body).getByRole('combobox', { name: 'Rechercher une édition' })
      ).toHaveFocus()
    );
    await userEvent.keyboard('FDN{ArrowDown}{Enter}');
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"edition":"fdn"');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
  },
};
