import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { CardDetailUnavailable } from './CardDetailUnavailable';
import { withCardPreview, folioStory, cardFixture } from './CardDetail.stories';
import type { useFolioModel } from './use-folio-model/use-folio-model';
const meta = {
  title: 'Screens/Card browser/Compositions/Unavailable detail',
  decorators: [withCardPreview],
  render: folioStory(CardDetailUnavailable),
  args: { card: cardFixture, onBack: fn(), detailState: 'error', editionsState: 'ready' },
} satisfies Meta<Parameters<typeof useFolioModel>[0]>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
    await expect(canvasElement.querySelector('[data-preview-state]')).toHaveAttribute(
      'data-preview-state',
      'ready'
    );
    const back = canvas.getByRole('button', { name: 'Back to results' });
    back.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onBack).toHaveBeenCalledTimes(1);
  },
};
export const Empty: Story = { args: { detailState: 'empty' } };
