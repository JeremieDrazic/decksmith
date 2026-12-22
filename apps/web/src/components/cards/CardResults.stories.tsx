import type { Meta, StoryObj } from '@storybook/react-vite';

import '../../i18n';
import { CardResults } from './CardResults';
import { SAMPLE_CARDS } from './card-sample.fixture';

const CARDS = Object.values(SAMPLE_CARDS);

const meta = {
  title: 'Components/Cards/CardResults',
  component: CardResults,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof CardResults>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { results: CARDS } };

export const Mobile: Story = {
  // Below the `md` breakpoint the results render as the vertical list layout.
  args: { results: CARDS },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
