import type { Meta, StoryObj } from '@storybook/react-vite';

import '../../i18n';
import { CardTile } from './CardTile';
import { SAMPLE_CARDS } from './card-sample.fixture';

const meta = {
  title: 'Components/Cards/CardTile',
  component: CardTile,
  parameters: { layout: 'padded', controls: { disable: true } },
  decorators: [
    (Story) => (
      <ul className="grid max-w-5xl grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-6">
        <Story />
      </ul>
    ),
  ],
} satisfies Meta<typeof CardTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { args: { result: SAMPLE_CARDS.bolt } };

export const Multicolour: Story = { args: { result: SAMPLE_CARDS.niv } };

export const UnknownPrice: Story = { args: { result: SAMPLE_CARDS.sol } };

export const MissingImageAndLongName: Story = { args: { result: SAMPLE_CARDS.jodah } };

export const WithoutPrint: Story = { args: { result: { ...SAMPLE_CARDS.bolt, print: null } } };
