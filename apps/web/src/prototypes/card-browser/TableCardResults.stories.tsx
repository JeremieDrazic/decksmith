import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { TableCardResults } from './TableCardResults';
import { resultStory, resultInteractions } from './CardResults.stories';
import { withCardPreview, cardFixture } from './CardDetail.stories';
import type { CardResultsProps } from './card-browser.types';
const meta = {
  title: 'Screens/Card browser/Compositions/Table results',
  decorators: [withCardPreview],
  render: resultStory(TableCardResults),
  args: {
    cards: [cardFixture],
    savedIds: new Set<string>(),
    toggleSaved: fn(),
    onSelect: fn(),
    view: 'table',
    auraStyle: 'panel',
    smokeStyle: 'incense',
    sort: 'name',
    descending: false,
    onSort: fn(),
  },
} satisfies Meta<CardResultsProps>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = { play: resultInteractions };
export const Empty: Story = { args: { cards: [] } };
export const Loading: Story = { args: { loading: true } };
export const SortColumn: Story = {
  play: async ({ canvasElement, args }) => {
    const sort = within(canvasElement).getByRole('button', { name: /cost/i });
    await userEvent.click(sort);
    await expect(args.onSort).toHaveBeenLastCalledWith('cmc');
    sort.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSort).toHaveBeenCalledTimes(2);
  },
};
