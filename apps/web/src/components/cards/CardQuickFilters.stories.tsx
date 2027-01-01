import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import '../../i18n';
import { CardQuickFilters } from './CardQuickFilters';

const meta = {
  title: 'Components/Cards/CardQuickFilters',
  component: CardQuickFilters,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { colors: [], rarities: [], onFiltersChange: fn() },
  decorators: [
    (Story) => (
      <div className="flex items-center gap-2">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardQuickFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Both controls say what is selected: the colours in the button's name, the rarity in its field. */
export const WithSelection: Story = {
  args: { colors: ['U', 'R'], rarities: ['mythic'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Colours, 2 selected' })).toBeInTheDocument();
    await expect(canvas.getByRole('combobox', { name: /rarity/i })).toHaveTextContent('Mythic');
  },
};

/** Each control sends back only its own field, by pointer and by keyboard. */
export const Interaction: Story = {
  args: { colors: ['U'], rarities: [] },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    await userEvent.click(canvas.getByRole('button', { name: 'Colours, 1 selected' }));
    const dialog = await body.findByRole('dialog', { name: 'Colours' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Red' }));
    await expect(args.onFiltersChange).toHaveBeenLastCalledWith({ colors: ['U', 'R'] });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());

    const rarity = canvas.getByRole('combobox', { name: /rarity/i });
    rarity.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(await body.findByRole('option', { name: 'Mythic' }));
    await expect(args.onFiltersChange).toHaveBeenLastCalledWith({ rarities: ['mythic'] });
  },
};
