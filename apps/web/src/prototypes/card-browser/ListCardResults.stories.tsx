import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ListCardResults } from './ListCardResults';
import { resultStory, resultInteractions } from './CardResults.stories';
import { withCardPreview, cardFixture } from './CardDetail.stories';
import type { CardResultsProps } from './card-browser.types';
const meta = {
  title: 'Screens/Card browser/Compositions/List results',
  decorators: [withCardPreview],
  render: resultStory(ListCardResults),
  args: {
    cards: [cardFixture],
    savedIds: new Set<string>(),
    toggleSaved: fn(),
    onSelect: fn(),
    view: 'list',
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
