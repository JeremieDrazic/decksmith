import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import type { ComponentType } from 'react';
import { I18nextProvider } from 'react-i18next';
import appI18n from '../../i18n';
import { prototypeCards } from './prototype-cards';
import { useFolioModel, type FolioBindings } from './use-folio-model/use-folio-model';
import { CardDetail } from './CardDetail';
import './card-folio.css';
const previewI18n = appI18n.cloneInstance({ lng: 'en' });
/** Uses real translations and container geometry without mounting the app's router. */
export const withCardPreview: Decorator = (Story) => (
  <I18nextProvider i18n={previewI18n}>
    <main className="@container/browser mx-auto max-w-6xl p-4">
      <Story />
    </main>
  </I18nextProvider>
);
const firstCard = prototypeCards.find((card) => card.name === 'Cultivate');
if (!firstCard) throw new globalThis.Error('Cultivate fixture is required by composition stories.');
export const cardFixture = firstCard;
/** Derives the actual folio bindings so previews preserve local navigation and loading behavior. */
export function folioStory(Component: ComponentType<{ model: FolioBindings }>) {
  return function FolioPreview(props: Parameters<typeof useFolioModel>[0]) {
    const model = useFolioModel(props);
    return (
      <div data-preview-editions={model.editionsOpen} data-preview-state={model.currentState}>
        <Component model={model} />
      </div>
    );
  };
}
const meta = {
  title: 'Screens/Card browser/Compositions/Card detail',
  component: CardDetail,
  decorators: [withCardPreview],
  excludeStories: ['withCardPreview', 'folioStory', 'cardFixture'],
  args: { card: cardFixture, onBack: fn(), detailState: 'ready', editionsState: 'ready' },
} satisfies Meta<typeof CardDetail>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1, name: cardFixture.name })).toBeVisible();
    const editions = canvas.getByRole('link', { name: /editions/i });
    await userEvent.click(editions);
    await expect(await canvas.findByRole('heading', { level: 1, name: 'Editions' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /back to card/i }));
    await waitFor(async () => {
      await expect(canvas.getByRole('link', { name: /editions/i })).toHaveFocus();
    });
  },
};
export const Loading: Story = {
  args: { detailState: 'loading' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toBeInTheDocument();
    await expect(within(canvasElement).queryByRole('link')).not.toBeInTheDocument();
  },
};
export const Error: Story = {
  args: { detailState: 'error' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /try again/i }));
    await expect(
      await canvas.findByRole('heading', { level: 1, name: cardFixture.name })
    ).toBeVisible();
  },
};
export const Empty: Story = { args: { detailState: 'empty' } };
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } } };
