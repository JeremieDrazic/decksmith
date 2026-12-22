import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, screen, userEvent, waitFor, within } from 'storybook/test';
import '../../i18n';
import { CardInspection } from './CardInspection';
import { VIEWER_SAMPLE } from './card-viewer.fixture';

const meta = {
  title: 'Components/App/CardInspection',
  component: CardInspection,
  args: VIEWER_SAMPLE,
} satisfies Meta<typeof CardInspection>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Inspect in 3D' });
    await expect(document.querySelector('canvas')).toBeNull();
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Inferno Titan' });
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await waitFor(() => expect(dialog.querySelector('canvas')).not.toBeNull());
    await fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(document.querySelector('canvas')).toBeNull();
    await userEvent.click(trigger);
    await screen.findByRole('dialog');
    await fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};
