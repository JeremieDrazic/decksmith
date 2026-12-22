import type { Meta, StoryObj } from '@storybook/react-vite';

import '../../i18n';
import { CardGrid } from './CardGrid';
import { SAMPLE_CARDS } from './card-sample.fixture';

const CARDS = Object.values(SAMPLE_CARDS);

const meta = {
  title: 'Components/Cards/CardGrid',
  component: CardGrid,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof CardGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { results: CARDS } };

export const Mobile: Story = {
  args: { results: CARDS },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
