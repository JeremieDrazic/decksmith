import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { EditionIcon } from './EditionIcon';
import { withCardPreview, cardFixture } from './CardDetail.stories';
const meta = {
  title: 'Screens/Card browser/Compositions/Edition symbol',
  component: EditionIcon,
  decorators: [withCardPreview],
  args: { code: cardFixture.setCode },
} satisfies Meta<typeof EditionIcon>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const image = canvasElement.querySelector('img');
    await expect(image).toHaveAttribute('alt', '');
    await expect(image).toHaveAttribute('src', '/prototype-sets/' + cardFixture.setCode + '.svg');
  },
};
