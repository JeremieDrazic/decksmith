import type { Meta, StoryObj } from '@storybook/react-vite';

import '../../i18n';
import { CardListItem } from './CardListItem';
import { SAMPLE_CARDS } from './card-sample.fixture';

const meta = {
  title: 'Components/Cards/CardListItem',
  component: CardListItem,
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    viewport: { defaultViewport: 'mobile1' },
  },
  decorators: [
    (Story) => (
      <ul className="max-w-md">
        <Story />
      </ul>
    ),
  ],
} satisfies Meta<typeof CardListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { result: SAMPLE_CARDS.bolt } };

export const Multicolour: Story = { args: { result: SAMPLE_CARDS.niv } };

export const UnknownPrice: Story = { args: { result: SAMPLE_CARDS.sol } };

export const MissingImageAndLongName: Story = { args: { result: SAMPLE_CARDS.jodah } };

export const WithoutPrint: Story = { args: { result: { ...SAMPLE_CARDS.bolt, print: null } } };
