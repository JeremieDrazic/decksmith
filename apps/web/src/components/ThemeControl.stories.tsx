import type { Meta, StoryObj } from '@storybook/react-vite';
import { ThemeProvider } from '@decksmith/web-ui';
import { expect, userEvent, within } from 'storybook/test';

import '../i18n';
import { ThemeControl } from './ThemeControl';

const meta = {
  title: 'Components/App/ThemeControl',
  component: ThemeControl,
  parameters: { layout: 'centered', controls: { disable: true } },
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
} satisfies Meta<typeof ThemeControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Toggling: Story = {
  // Choosing a theme is a genuine sync-with-outside-React effect: it flips the
  // `.dark` class on <html> (what Tailwind reads), the control's aria-checked, and
  // the localised label — together, by pointer and by keyboard (Space). The initial
  // html class is restored at the end so the shared document does not leak to other
  // stories' a11y runs.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('switch');
    const root = document.documentElement;
    const hadDark = root.classList.contains('dark');

    const startedDark = toggle.getAttribute('aria-checked') === 'true';
    const startName = toggle.getAttribute('aria-label');

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-checked', String(!startedDark));
    await expect(root.classList.contains('dark')).toBe(!startedDark);
    await expect(toggle.getAttribute('aria-label')).not.toBe(startName);

    toggle.focus();
    await userEvent.keyboard(' ');
    await expect(toggle).toHaveAttribute('aria-checked', String(startedDark));
    await expect(root.classList.contains('dark')).toBe(startedDark);
    await expect(toggle.getAttribute('aria-label')).toBe(startName);

    root.classList.toggle('dark', hadDark);
  },
};
