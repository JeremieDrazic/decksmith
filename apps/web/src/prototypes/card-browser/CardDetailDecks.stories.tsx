import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { CardDetailDecks } from './CardDetailDecks';
import { withCardPreview, folioStory, cardFixture } from './CardDetail.stories';
import type { useFolioModel } from './use-folio-model/use-folio-model';
const meta = {
  title: 'Screens/Card browser/Compositions/Deck inventory',
  decorators: [withCardPreview],
  render: folioStory(CardDetailDecks),
  args: { card: cardFixture, onBack: fn(), detailState: 'ready', editionsState: 'ready' },
} satisfies Meta<Parameters<typeof useFolioModel>[0]>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Empty: Story = { args: { card: { ...cardFixture, decks: [] } } };
