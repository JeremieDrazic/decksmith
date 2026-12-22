import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import '../../i18n';
import { Button } from '@decksmith/web-ui';
import { CardViewer } from './CardViewer';
import { VIEWER_SAMPLE } from './card-viewer.fixture';

const meta = {
  title: 'Components/App/CardViewer',
  component: CardViewer,
  args: VIEWER_SAMPLE,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof CardViewer>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Automatic: Story = { args: { preferences: { automatic: true, interaction: 'drag' } } };
export const Hover: Story = { args: { preferences: { automatic: true, interaction: 'hover' } } };
export const NonfoilOnly: Story = {
  args: { print: { ...VIEWER_SAMPLE.print, finishes: ['nonfoil'] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('radio')).toHaveLength(1);
  },
};
export const Unsupported: Story = {
  args: {
    print: { ...VIEWER_SAMPLE.print, finishes: ['foil'], promoTypes: ['textured'] },
    preferences: { automatic: true, interaction: 'drag' },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('status')).toHaveTextContent('cannot be simulated');
    await expect(canvasElement.querySelector('canvas')).toBeNull();
  },
};
export const UnknownMetadata: Story = {
  args: { print: { ...VIEWER_SAMPLE.print, finishes: ['foil'], promoTypes: null } },
};
export const NoImage: Story = { args: { print: { ...VIEWER_SAMPLE.print, imageUris: null } } };
export const NoFinishes: Story = { args: { print: { ...VIEWER_SAMPLE.print, finishes: [] } } };
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
export const Activation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('canvas')).toBeNull();
    const activate = canvas.getByRole('button', { name: 'Activate interactive view' });
    activate.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvasElement.querySelector('canvas')).not.toBeNull());
    await userEvent.click(canvas.getByRole('button', { name: 'Use static image' }));
    await expect(canvasElement.querySelector('canvas')).toBeNull();
  },
};
export const PrintChanges: Story = {
  render: function PrintChangeSample(args) {
    const [other, setOther] = useState(false);
    const print = other
      ? { ...args.print, id: 'another-print', finishes: ['nonfoil'] }
      : args.print;
    return (
      <>
        <Button onClick={() => setOther(true)}>Change printing</Button>
        <CardViewer {...args} key={print.id} print={print} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Traditional foil' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Change printing' }));
    await expect(canvas.getAllByRole('radio')).toHaveLength(1);
    await expect(canvas.getByRole('radio', { name: 'Nonfoil' })).toBeChecked();
  },
};

export const TextureFailure: Story = {
  args: {
    preferences: { automatic: true, interaction: 'drag' },
    print: {
      ...VIEWER_SAMPLE.print,
      imageUris: {
        front: { ...VIEWER_SAMPLE.print.imageUris.front, large: 'data:image/png;base64,invalid' },
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('static reference'));
    await expect(canvasElement.querySelector('img')).toBeVisible();
    await expect(canvasElement.querySelector('img')).toHaveAttribute(
      'src',
      VIEWER_SAMPLE.print.imageUris.front.normal
    );
  },
};
