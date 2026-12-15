import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { I18nextProvider } from 'react-i18next';
import appI18n from '../../i18n';
import { CardPropertyFilters } from './CardPropertyFilters';
import type { AdvancedCriteria } from './card-browser.types';

const frenchI18n = appI18n.cloneInstance({ lng: 'fr' });

const meta = {
  title: 'Screens/Card Browser/Property filters',
  component: CardPropertyFilters,
  decorators: [
    (Story) => (
      <I18nextProvider i18n={frenchI18n}>
        <Story />
      </I18nextProvider>
    ),
  ],
} satisfies Meta<typeof CardPropertyFilters>;
export default meta;
type Story = StoryObj<typeof CardPropertyFilters>;

function Example() {
  const [criteria, setCriteria] = useState<AdvancedCriteria>({});
  return (
    <div className="max-w-md rounded-surface bg-surface-raised p-5">
      <CardPropertyFilters
        criteria={criteria}
        onChange={(key, value) => setCriteria((previous) => ({ ...previous, [key]: value }))}
      />
      <CardPropertyFilters
        section="stats"
        criteria={criteria}
        onChange={(key, value) => setCriteria((previous) => ({ ...previous, [key]: value }))}
      />
    </div>
  );
}
export const Playground: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const green = canvas.getByRole('button', { name: 'Identité · Vert' });
    await userEvent.click(green);
    await expect(green).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Identité · Incolore' }));
    await expect(green).toHaveAttribute('aria-pressed', 'false');
    const power = canvas.getByRole('textbox', { name: 'Force' });
    await userEvent.type(power, '0');
    await expect(power).toHaveValue('0');
  },
};
