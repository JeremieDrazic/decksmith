import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { CardDetailIdentity } from './CardDetailIdentity';
import { withCardPreview, folioStory, cardFixture } from './CardDetail.stories';
import type { useFolioModel } from './use-folio-model/use-folio-model';
const meta = {
  title: 'Screens/Card browser/Compositions/Card identity',
  decorators: [withCardPreview],
  render: folioStory(CardDetailIdentity),
  args: { card: cardFixture, onBack: fn(), detailState: 'ready', editionsState: 'ready' },
} satisfies Meta<Parameters<typeof useFolioModel>[0]>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Loading: Story = { args: { detailState: 'loading' } };
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
export const LongName: Story = {
  args: {
    card: { ...cardFixture, name: 'The exceptionally long translated name of this Magic card' },
  },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
