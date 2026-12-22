import type { Meta, StoryObj } from '@storybook/react-vite';
import { I18nextProvider } from 'react-i18next';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { InputGroup } from '@decksmith/web-ui';
import appI18n from '../../i18n';
import { BrowserSearchHistory } from './BrowserSearchHistory';
import { useBrowserController } from './use-browser-controller/use-browser-controller';

const frenchI18n = appI18n.cloneInstance({ lng: 'fr' });

function Example() {
  const model = useBrowserController({});
  return (
    <main className="w-full max-w-lg p-5">
      <h1 id="browser-title" tabIndex={-1}>
        Cartes
      </h1>
      <InputGroup ref={model.recentAnchor} className="mt-3 h-auto">
        <BrowserSearchHistory model={model} />
      </InputGroup>
      <button type="button" className="mt-4">
        Outside history
      </button>
    </main>
  );
}

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserHistoryPanel',
  render: () => <Example />,
  decorators: [
    (Story) => (
      <I18nextProvider i18n={frenchI18n}>
        <Story />
      </I18nextProvider>
    ),
  ],
  parameters: {
    viewport: {
      options: { mobile: { name: 'Mobile 390', styles: { width: '390px', height: '844px' } } },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Rechercher des cartes' });
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cultivate' })).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(input).toHaveFocus();
  },
};

export const MobileDismissalAndSelection: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Dernières recherches' });
    const input = canvas.getByRole('textbox', { name: 'Rechercher des cartes' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Dernières recherches' });
    await waitFor(() =>
      expect(dialog).toContainElement(
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      )
    );
    await userEvent.tab();
    await expect(dialog).toContainElement(
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(input).toHaveValue('');

    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('button', { name: 'Fermer' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(input).toHaveValue('');

    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('button', { name: 'Cultivate' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(input).toHaveValue('Cultivate');
    await waitFor(() => expect(canvas.getByRole('heading', { name: 'Cartes' })).toHaveFocus());
    await expect(input).not.toHaveFocus();
  },
};
