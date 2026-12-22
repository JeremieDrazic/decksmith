import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { I18nextProvider } from 'react-i18next';
import { expect, userEvent, within } from 'storybook/test';
import appI18n from '../../i18n';
import { KeywordFilterField } from './KeywordFilterField';

const frenchI18n = appI18n.cloneInstance({ lng: 'fr' });
const meta = {
  title: 'Screens/Card Browser/Keyword field',
  component: KeywordFilterField,
  decorators: [
    (Story) => (
      <I18nextProvider i18n={frenchI18n}>
        <Story />
      </I18nextProvider>
    ),
  ],
} satisfies Meta<typeof KeywordFilterField>;
export default meta;
type Story = StoryObj<typeof KeywordFilterField>;

function Example() {
  const [value, setValue] = useState('');
  return (
    <div className="max-w-md rounded-surface bg-surface-raised p-5">
      <KeywordFilterField kind="oracle" value={value} onChange={setValue} />
    </div>
  );
}
export const Playground: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Vol' }));
    const input = canvas.getByRole('textbox', { name: 'Texte Oracle' });
    await expect(input).toHaveValue('');
    await userEvent.type(input, 'add');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { name: 'Retirer add' })).toBeVisible();
    await userEvent.keyboard('{Backspace}');
    await expect(canvas.queryByRole('button', { name: 'Retirer add' })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Retirer Vol' }));
    await expect(canvas.getByRole('button', { name: 'Vol' })).toBeVisible();
  },
};
