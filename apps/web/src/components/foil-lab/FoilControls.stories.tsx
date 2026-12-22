import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FOIL_LAB } from './foil-lab-config';
import { FoilControls } from './FoilControls';

const meta = {
  title: 'Experiments/Foil controls',
  component: FoilControls,
  args: { state: FOIL_LAB.defaults, dispatch: fn() },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof FoilControls>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Nonfoil: Story = { args: { state: { ...FOIL_LAB.defaults, finish: 'nonfoil' } } };
