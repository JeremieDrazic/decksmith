import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { CardDetailInformation } from './CardDetailInformation';
import { withCardPreview, folioStory, cardFixture } from './CardDetail.stories';
import type { useFolioModel } from './use-folio-model/use-folio-model';
const meta = {
  title: 'Screens/Card browser/Compositions/Card information',
  decorators: [withCardPreview],
  render: folioStory(CardDetailInformation),
  args: { card: cardFixture, onBack: fn(), detailState: 'ready', editionsState: 'ready' },
} satisfies Meta<Parameters<typeof useFolioModel>[0]>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const editions = within(canvasElement).getByRole('link', { name: 'View editions' });
    editions.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvasElement.querySelector('[data-preview-editions]')).toHaveAttribute(
      'data-preview-editions',
      'true'
    );
  },
};
export const Loading: Story = { args: { detailState: 'loading' } };
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
