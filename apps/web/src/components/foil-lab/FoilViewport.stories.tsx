import '../../i18n';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FOIL_LAB } from './foil-lab-config';
import { FoilViewport } from './FoilViewport';

const meta = {
  title: 'Experiments/Foil viewport',
  component: FoilViewport,
  args: { state: FOIL_LAB.defaults, dispatch: fn() },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FoilViewport>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const StaticFallback: Story = { args: { staticOnly: true } };
