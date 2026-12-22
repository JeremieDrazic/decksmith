import { useState } from 'react';
import { Button } from '@decksmith/web-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, userEvent, within } from 'storybook/test';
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

export const IndependentResources: Story = {
  render: function IndependentViewers(args) {
    const [first, setFirst] = useState(true);
    const [yaw, setYaw] = useState(0);
    return (
      <>
        <Button onClick={() => setFirst(false)}>Close first viewer</Button>
        <Button onClick={() => setYaw(20)}>Turn second viewer</Button>
        <div className="grid h-96 grid-cols-2">
          {first ? <FoilScene key="first" {...args} /> : null}
          <FoilScene key="second" {...args} state={{ ...args.state, yaw }} />
        </div>
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvasElement.querySelectorAll('canvas')).toHaveLength(2));
    await waitFor(() => expect(args.onReady).toHaveBeenCalled());
    await userEvent.click(canvas.getByRole('button', { name: 'Close first viewer' }));
    await expect(canvasElement.querySelectorAll('canvas')).toHaveLength(1);
    args.onReady.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Turn second viewer' }));
    await waitFor(() => expect(args.onReady).toHaveBeenCalled());
    await expect(args.onFailure).not.toHaveBeenCalled();
  },
};
