import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { CardDetailIllustration } from './CardDetailIllustration';
import { withCardPreview, folioStory, cardFixture } from './CardDetail.stories';
import type { useFolioModel } from './use-folio-model/use-folio-model';
const meta = {
  title: 'Screens/Card browser/Compositions/Card illustration',
  decorators: [withCardPreview],
  render: folioStory(CardDetailIllustration),
  args: { card: cardFixture, onBack: fn(), detailState: 'ready', editionsState: 'ready' },
} satisfies Meta<Parameters<typeof useFolioModel>[0]>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Loading: Story = { args: { detailState: 'loading' } };
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
