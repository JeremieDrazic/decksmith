import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { FOIL_LAB } from './foil-lab-config';
import { FoilScene } from './FoilScene';

const meta = {
  title: 'Experiments/Foil scene',
  component: FoilScene,
  args: { state: FOIL_LAB.defaults, onFailure: fn(), onReady: fn() },
  play: async ({ args }) => {
    await waitFor(() => expect(args.onReady).toHaveBeenCalled());
    await expect(args.onFailure).not.toHaveBeenCalled();
  },
  decorators: [
    (Story) => (
      <div className="h-[32rem] bg-bg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FoilScene>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Etched: Story = { args: { state: { ...FOIL_LAB.defaults, finish: 'etched' } } };
export const Surge: Story = { args: { state: { ...FOIL_LAB.defaults, finish: 'surge' } } };
export const Galaxy: Story = { args: { state: { ...FOIL_LAB.defaults, finish: 'galaxy' } } };

export const TraditionalOffAxis: Story = {
  args: { state: { ...FOIL_LAB.defaults, sample: 'titan', yaw: 40, pitch: 10 } },
};
export const TitanArtworkMask: Story = {
  args: {
    state: { ...FOIL_LAB.defaults, sample: 'titan', mask: 'art', showMask: true, yaw: 0, pitch: 0 },
  },
};
export const BorderlessArtworkMask: Story = {
  args: {
    state: { ...FOIL_LAB.defaults, sample: 'pool', mask: 'art', showMask: true, yaw: 0, pitch: 0 },
  },
};
