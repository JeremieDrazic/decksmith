import type { Meta, StoryObj } from '@storybook/react-vite';

import '../../i18n';
import { CardResults } from './CardResults';
import { SAMPLE_CARDS } from './card-sample.fixture';

const CARDS = Object.values(SAMPLE_CARDS);

const meta = {
  title: 'Components/Cards/CardResults',
  component: CardResults,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { results: CARDS, wide: true },
} satisfies Meta<typeof CardResults>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Mobile: Story = {
  // The list layout the route shows below the `md` breakpoint.
  args: { wide: false },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
