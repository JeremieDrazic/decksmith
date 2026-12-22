import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import '../../i18n';
import { ViewerPreferences } from './ViewerPreferences';

const meta = {
  title: 'Components/App/ViewerPreferences',
  component: ViewerPreferences,
  args: { value: { automatic: false, interaction: 'drag' }, onChange: fn() },
} satisfies Meta<typeof ViewerPreferences>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox'));
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};
export const Editing: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByRole('checkbox', {
      name: 'Activate interactive cards automatically',
    });
    await userEvent.click(checkbox);
    await expect(args.onChange).toHaveBeenCalledWith({ automatic: true });
    checkbox.focus();
    await userEvent.keyboard(' ');
    await expect(args.onChange).toHaveBeenCalledTimes(2);
    const drag = canvas.getByRole('radio', { name: 'Drag', exact: true });
    drag.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(args.onChange).toHaveBeenCalledWith({ interaction: 'hover' });
  },
};
