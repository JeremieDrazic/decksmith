import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import '../../i18n';
import { ThemeProvider } from '@decksmith/web-ui';
import { FOIL_LAB } from './foil-lab-config';
import { FoilLab } from './FoilLab';

const meta = {
  title: 'Experiments/Card material lab',
  component: FoilLab,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
} satisfies Meta<typeof FoilLab>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Comparing: Story = {
  args: { initialState: { ...FOIL_LAB.defaults, finish: 'surge', comparing: true } },
};
export const MaskInspection: Story = {
  args: { initialState: { ...FOIL_LAB.defaults, mask: 'frame', showMask: true } },
};
export const Nonfoil: Story = {
  args: { initialState: { ...FOIL_LAB.defaults, finish: 'nonfoil' } },
};
export const StaticFallback: Story = {
  args: { staticOnly: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('static reference');
  },
};
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
export const LightTheme: Story = { globals: { theme: 'light' } };
export const Controls: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Surge', exact: true }));
    await expect(canvas.getByRole('radio', { name: 'Surge', exact: true })).toBeChecked();
    const compare = canvas.getByRole('button', { name: 'Compare nonfoil' });
    await userEvent.click(compare);
    await expect(compare).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('slider', { name: 'Foil strength' })).toBeDisabled();
    compare.focus();
    await userEvent.keyboard(' ');
    await expect(compare).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.getByRole('slider', { name: 'Foil strength' })).toBeEnabled();
    const turn = canvas.getByRole('slider', { name: 'Turn', exact: true });
    // Native range default keyboard actions are exercised with real Playwright key events.
    canvas.getByRole('radio', { name: 'Surge', exact: true }).focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Galaxy', exact: true })).toBeChecked();
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Show reflective area' }));
    await expect(canvas.getByRole('checkbox')).toBeChecked();
    canvas.getByRole('checkbox').focus();
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('checkbox')).not.toBeChecked();
    await userEvent.click(canvas.getByRole('button', { name: 'Reset', exact: true }));
    await expect(turn).toHaveValue('-16');
    await expect(canvas.getByRole('radio', { name: 'Traditional', exact: true })).toBeChecked();
  },
};
