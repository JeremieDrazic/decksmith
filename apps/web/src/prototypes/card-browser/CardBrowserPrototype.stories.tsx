import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';

import type { ApiClient } from '@decksmith/api-client';
import { ApiClientProvider } from '@decksmith/query';
import { ThemeProvider, useTheme, type Theme } from '@decksmith/web-ui';

import appI18n from '../../i18n';
import { AppShell } from '../../components/shell/AppShell';
import type { BrowserState } from './card-browser.types';
import { CardBrowserPrototype } from './CardBrowserPrototype';

const Content = createContext<ReactNode>(null);

function unavailable(): Promise<never> {
  return Promise.reject(new Error('This prototype has no backend.'));
}

// Every method is local, including the account menu's logout action.
const localClient: ApiClient = {
  auth: {
    register: unavailable,
    login: unavailable,
    logout: () => Promise.resolve({ message: 'Local preview' }),
    refresh: unavailable,
    forgotPassword: unavailable,
    resetPassword: unavailable,
    me: () => Promise.resolve(null),
  },
  cards: {
    search: unavailable,
    autocomplete: unavailable,
    getCard: unavailable,
    getCardPrints: unavailable,
  },
  users: {
    getUser: unavailable,
    updateUser: unavailable,
    getUserPreferences: unavailable,
    updateUserPreferences: unavailable,
  },
};

function PreviewContent() {
  return useContext(Content);
}

function PreviewShell() {
  return (
    <AppShell
      initialWide={true}
      initialFolded={false}
      user={{
        id: '32c2dd29-e7cf-4654-8585-8037720a0496',
        email: 'alex@example.test',
        username: 'alex',
        displayName: 'Alex Martin',
        avatarUrl: null,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      }}
    />
  );
}

function SyncTheme({ theme }: { theme: Theme }) {
  const { setTheme } = useTheme();
  useEffect(() => {
    setTheme(theme);
  }, [theme, setTheme]);
  return null;
}

function PrototypeFrame({
  children,
  theme,
  language,
}: {
  children: ReactNode;
  theme: Theme;
  language: 'en' | 'fr';
}) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } })
  );
  const [i18n] = useState(() => appI18n.cloneInstance({ lng: language }));
  const [router] = useState(() => {
    const root = createRootRoute({ component: PreviewShell });
    const childrenRoutes = ['/cards', '/dashboard', '/login'].map((path) =>
      createRoute({ getParentRoute: () => root, path, component: PreviewContent })
    );
    return createRouter({
      routeTree: root.addChildren(childrenRoutes),
      history: createMemoryHistory({ initialEntries: ['/cards'] }),
    });
  });
  useEffect(() => {
    void i18n.changeLanguage(language);
  }, [i18n, language]);
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <ApiClientProvider client={localClient}>
          <ThemeProvider initialTheme={theme}>
            <SyncTheme theme={theme} />
            <Content.Provider value={children}>
              <RouterProvider router={router} />
            </Content.Provider>
          </ThemeProvider>
        </ApiClientProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}

const meta = {
  title: 'Screens/Card browser',
  component: CardBrowserPrototype,
  parameters: {
    layout: 'fullscreen',
    viewport: {
      options: { mobile: { name: 'Mobile 390', styles: { width: '390px', height: '844px' } } },
    },
    docs: {
      description: {
        component:
          'Reviewed visual reference. See apps/docs/design/card-browser-implementation.md for production integration. Real AppShell and design system; 16 local fixtures. Gallery, list and table share search/filter state. Images © Wizards of the Coast, sourced from Scryfall; prices and ownership are fictitious. No backend requests, including account actions.',
      },
    },
  },
  args: { initialView: 'gallery', state: 'ready', missingImages: false, auraStyle: 'panel' },
  argTypes: {
    initialView: { control: 'inline-radio', options: ['gallery', 'compact', 'list', 'table'] },
    smokeStyle: {
      if: { arg: 'auraStyle', eq: 'ribbon' },
      control: 'inline-radio',
      options: ['incense', 'mist', 'arcane'],
    },
    auraStyle: { control: 'inline-radio', options: ['panel', 'ribbon', 'soft'] },
    state: { control: 'inline-radio', options: ['ready', 'loading', 'empty', 'error'] },
    detailState: { control: 'select', options: ['ready', 'loading', 'empty', 'error'] },
    editionsState: { control: 'select', options: ['ready', 'loading', 'empty', 'error'] },
  },
  decorators: [
    (Story, context) => (
      <PrototypeFrame theme={context.globals['theme'] === 'light' ? 'light' : 'dark'} language="fr">
        <Story
          key={`${String(context.args.initialView)}-${String(context.args.state)}-${String(context.args.missingImages)}`}
        />
      </PrototypeFrame>
    ),
  ],
} satisfies Meta<typeof CardBrowserPrototype>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const BrowseAndConsult: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = await canvas.findByRole('textbox', { name: 'Rechercher des cartes' });
    await expect(getComputedStyle(document.documentElement).backgroundColor).toBe(
      getComputedStyle(document.body).backgroundColor
    );
    await userEvent.type(search, 'cultivate');
    await expect(canvas.getByRole('button', { name: 'Consulter Cultivate' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Liste' }));
    await expect(canvas.getByRole('button', { name: 'Consulter Cultivate' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Tableau' }));
    await expect(canvas.getByRole('table')).toBeVisible();
    await expect(search).toHaveValue('cultivate');
    await expect(canvas.getByRole('button', { name: 'Tableau' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(canvas.getByRole('button', { name: 'Liste' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    await userEvent.click(
      within(canvas.getByRole('table')).getByRole('button', { name: 'Cultivate' })
    );
    await expect(await canvas.findByRole('heading', { name: 'Cultivate' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Retour aux résultats' }));
    await expect(canvas.getByRole('table')).toBeVisible();
    await expect(
      within(canvas.getByRole('table')).getByRole('button', { name: 'Cultivate' })
    ).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Effacer la recherche' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Images' }));
  },
};

export const ListView: Story = { args: { initialView: 'list' } };
export const TableView: Story = { args: { initialView: 'table' } };
export const Mobile: Story = { globals: { viewport: { value: 'mobile', isRotated: false } } };
export const Loading: Story = {
  args: { state: 'loading' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = await canvas.findByRole('region', { name: 'Chargement des cartes…' });
    await expect(region).toHaveAttribute('aria-busy', 'true');
    await expect(region.querySelectorAll('[data-result-image]')).toHaveLength(12);
    await expect(region.querySelector('img')).not.toBeInTheDocument();
    await expect(region.querySelector('canvas')).not.toBeInTheDocument();
    await expect(
      canvas.queryByRole('button', { name: 'Consulter Cultivate' })
    ).not.toBeInTheDocument();
    await expect(region.querySelector('[data-result-loading]')).toHaveAttribute('inert');
    const title = region.querySelector('[data-result-placeholder=title]');
    if (!title) throw new globalThis.Error('Missing card title placeholder');
    await expect(getComputedStyle(title).color).toBe('rgba(0, 0, 0, 0)');
  },
};
export const ListLoading: Story = { ...Loading, args: { state: 'loading', initialView: 'list' } };
export const TableLoading: Story = {
  args: { state: 'loading', initialView: 'table' },
  play: async ({ canvasElement }) => {
    const region = await within(canvasElement).findByRole('region', {
      name: 'Chargement des cartes…',
    });
    if (globalThis.matchMedia('(min-width: 768px)').matches) {
      await expect(region.querySelectorAll('thead th')).toHaveLength(9);
      await expect(region.querySelectorAll('tbody tr')).toHaveLength(12);
    } else await expect(region.querySelectorAll('[data-result-image]')).toHaveLength(12);
    await expect(region.querySelector('[data-result-loading]')).toHaveAttribute('inert');
    const title = region.querySelector('[data-result-placeholder=title]');
    if (!title) throw new globalThis.Error('Missing card title placeholder');
    await expect(getComputedStyle(title).color).toBe('rgba(0, 0, 0, 0)');
  },
};
export const Empty: Story = {
  args: { state: 'empty' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Effacer la recherche et les filtres' })
    );
    await expect(canvas.getByRole('button', { name: 'Consulter Cultivate' })).toBeVisible();
  },
};
export const ErrorState: Story = {
  args: { state: 'error' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const alert = await canvas.findByRole('alert');
    await expect(
      within(alert).getByRole('heading', { name: 'Les cartes ne sont pas disponibles' })
    ).toBeVisible();
    await userEvent.click(within(alert).getByRole('button', { name: 'Réessayer' }));
    await expect(canvas.getByRole('button', { name: 'Consulter Cultivate' })).toBeVisible();
  },
};
export const MobileLoading: Story = {
  ...Loading,
  ...Mobile,
  args: { state: 'loading' },
  play: Loading.play,
};
export const MobileEmpty: Story = { ...Mobile, args: { state: 'empty' } };
export const MobileError: Story = { ...Mobile, args: { state: 'error' } };
export const MissingImages: Story = { args: { missingImages: true } };
export const Light: Story = { globals: { theme: 'light' } };
export const LightTable: Story = { ...Light, args: { initialView: 'table' } };
export const Filters: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const panel = await within(document.body).findByRole('dialog');
    await waitFor(() =>
      expect(panel.getAnimations().some((animation) => animation.playState === 'running')).toBe(
        false
      )
    );
    const dialog = within(panel);
    await userEvent.click(dialog.getByRole('button', { name: 'Incolore' }));
    const mana = dialog.getByRole('textbox', { name: 'Valeur de mana' });
    mana.scrollIntoView({ block: 'center', behavior: 'instant' });
    const increment = dialog.getByRole('button', { name: 'Augmenter la valeur de mana' });
    await userEvent.click(increment);
    await userEvent.click(increment);
    await expect(mana).toHaveValue('1');
    await userEvent.click(dialog.getByRole('button', { name: 'Voir 1 carte' }));
    await expect(canvas.getByRole('button', { name: 'Consulter Sol Ring' })).toBeVisible();
    await expect(
      canvas.queryByRole('button', { name: 'Consulter Cultivate' })
    ).not.toBeInTheDocument();
  },
};
export const MobileFilters: Story = { ...Filters, ...Mobile, play: Filters.play };
export const CardConsultation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Consulter Birds of Paradise' })
    );
    await expect(await canvas.findByRole('heading', { name: 'Birds of Paradise' })).toBeVisible();
    await expect(
      canvas.queryByRole('heading', { name: 'Règles et précisions' })
    ).not.toBeInTheDocument();
  },
};
export const MobileCardConsultation: Story = {
  ...CardConsultation,
  ...Mobile,
  play: CardConsultation.play,
};

export const CollectionContext: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole('button', { name: 'Consulter Birds of Paradise' });
    const card = trigger.closest('li');
    if (!card) throw new globalThis.Error('Missing card result');
    await expect(within(card).getByText('2 proxies')).toBeVisible();
    await expect(within(card).queryByText('0 original')).not.toBeInTheDocument();
    await expect(within(card).queryByText('Meren, le cycle du vivant')).not.toBeInTheDocument();
    await userEvent.click(within(card).getByRole('button', { name: /3 decks/ }));
    await waitFor(() =>
      expect(within(document.body).getByText('Meren, le cycle du vivant')).toBeVisible()
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(
        within(document.body).queryByRole('dialog', { name: 'Birds of Paradise · 3 decks' })
      ).not.toBeInTheDocument()
    );
    await userEvent.click(
      within(card).getByRole('button', { name: 'Consulter Birds of Paradise' })
    );
    await expect(await canvas.findByRole('heading', { name: 'Dans 3 decks' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: '{T}' }).querySelector('svg')).toBeVisible();
    await expect(
      within(canvas.getByRole('region', { name: 'Birds of Paradise' })).getByText('2 proxies')
    ).toBeVisible();
    await expect(
      within(canvas.getByRole('region', { name: 'Birds of Paradise' })).getByText(
        'Meren, le cycle du vivant'
      )
    ).toBeVisible();
  },
};
export const MobileCollectionContext: Story = {
  ...CollectionContext,
  ...Mobile,
  play: CollectionContext.play,
};
export const LightCardConsultation: Story = { ...CardConsultation, globals: { theme: 'light' } };
export const NoCollectionContext: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      await canvas.findByRole('textbox', { name: 'Rechercher des cartes' }),
      'Tireless Provisioner'
    );
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Consulter Tireless Provisioner' })
    );
    await expect(await canvas.findByRole('heading', { name: 'Decks' })).toBeVisible();
    await expect(canvas.queryByText('0 proxy')).not.toBeInTheDocument();
    await expect(
      within(canvas.getByRole('region', { name: 'Tireless Provisioner' })).getByText(
        'Dans aucun deck'
      )
    ).toBeVisible();
  },
};

export const CompactGrid: Story = { args: { initialView: 'compact' } };
export const SoftGradientComparison: Story = { args: { auraStyle: 'soft' } };
export const CompactLoading: Story = {
  ...Loading,
  args: { initialView: 'compact', state: 'loading' },
};
export const CardOptions: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Options pour Birds of Paradise' })
    );
    await userEvent.click(await within(document.body).findByText('Marquer à revoir'));
    const trigger = canvas.getByRole('button', { name: 'Consulter Birds of Paradise' });
    const card = trigger.closest('li');
    if (!card) throw new globalThis.Error('Missing card');
    await waitFor(() => expect(within(card).getByText('À revoir')).toBeVisible());
    await userEvent.click(canvas.getByRole('button', { name: 'Grille compacte' }));
    const compactTrigger = canvas.getByRole('button', { name: 'Consulter Birds of Paradise' });
    const compactCard = compactTrigger.closest('li');
    if (!compactCard) throw new globalThis.Error('Missing compact card');
    await waitFor(() => expect(within(compactCard).getByText('À revoir')).toBeVisible());
    await expect(canvas.getByRole('button', { name: 'Grille compacte' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Options pour Birds of Paradise' }));
    await userEvent.click(await within(document.body).findByText('Retirer de ma sélection'));
    await expect(within(compactCard).queryByText('À revoir')).not.toBeInTheDocument();
  },
};
export const MobileCardOptions: Story = {
  ...Mobile,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Options pour Birds of Paradise' })
    );
    const dialog = await within(document.body).findByRole('dialog', {
      name: 'Options pour Birds of Paradise',
    });
    await expect(dialog.querySelector('[data-slot=drawer-handle]')).toBeInTheDocument();
    await expect(dialog.querySelector('[data-slot=drawer-close-button]')).not.toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Marquer à revoir' }));
    await waitFor(() => expect(canvas.getByText('À revoir')).toBeVisible());
  },
};

export const ShaderHover: Story = {
  args: { auraStyle: 'ribbon' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole('button', { name: 'Consulter Birds of Paradise' });
    await userEvent.hover(trigger);
    const shader = canvasElement.querySelector<HTMLCanvasElement>('canvas[data-shader-state]');
    await expect(shader).toBeInTheDocument();
    if (shader?.dataset['shaderState'] === 'ready') {
      await waitFor(() => expect(shader).toHaveAttribute('data-shader-active', 'true'));
      const owner = trigger.closest('li');
      const ribbon = owner?.querySelector('.card-mana-ribbon');
      if (!owner || !ribbon) throw new globalThis.Error('Missing ribbon owner');
      await expect(owner).toHaveAttribute('data-mist-visible', 'true');
      await expect(Number.parseFloat(shader.style.width)).toBeGreaterThan(
        owner.getBoundingClientRect().width
      );
      await waitFor(() => expect(getComputedStyle(ribbon).opacity).toBe('0'));
      await userEvent.unhover(trigger);
      await waitFor(() => expect(owner).not.toHaveAttribute('data-mist-visible'));
      await waitFor(() => expect(getComputedStyle(ribbon).opacity).toBe('0.9'));
      await waitFor(() => expect(shader).toHaveAttribute('data-shader-active', 'false'));
    }
  },
};

export const PaginationAndRecentSearches: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Page suivante' }));
    await expect(canvas.getByRole('button', { name: 'Page 2' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    const search = canvas.getByRole('textbox', { name: 'Rechercher des cartes' });
    await userEvent.type(search, 'Tireless{Enter}');
    await expect(
      canvas.getByRole('button', { name: 'Consulter Tireless Provisioner' })
    ).toBeVisible();
    await expect(
      canvas.queryByRole('navigation', { name: 'Pagination des cartes' })
    ).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Effacer la recherche' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Dernières recherches' }));
    await userEvent.click(await within(document.body).findByRole('button', { name: 'Tireless' }));
    await expect(search).toHaveValue('Tireless');
  },
};
export const TableSorting: Story = {
  args: { initialView: 'table' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = await canvas.findByRole('table');
    await expect(canvasElement.querySelector('canvas[data-shader-state]')).not.toBeInTheDocument();
    const price = within(table).getByRole('button', { name: 'Prix EUR' });
    await userEvent.click(price);
    await expect(price.closest('th')).toHaveAttribute('aria-sort', 'ascending');
    await userEvent.click(price);
    await expect(price.closest('th')).toHaveAttribute('aria-sort', 'descending');
    await userEvent.click(canvas.getByRole('button', { name: 'Page suivante' }));
    const first = table.querySelector<HTMLElement>('[data-card-id]')?.dataset['cardId'];
    await expect(first).toBeTruthy();
    for (const name of ['Images', 'Liste', 'Grille compacte', 'Tableau']) {
      await userEvent.click(canvas.getByRole('button', { name }));
      await expect(canvasElement.querySelector('[data-card-id]')).toHaveAttribute(
        'data-card-id',
        first
      );
      await expect(canvas.getByRole('button', { name: 'Page 2' })).toHaveAttribute(
        'aria-current',
        'page'
      );
    }
    await expect(canvas.getByRole('button', { name: 'Prix EUR' }).closest('th')).toHaveAttribute(
      'aria-sort',
      'descending'
    );
  },
};
export const CardRulings: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Consulter Cultivate' }));
    await expect(
      await canvas.findByRole('heading', { name: 'Règles et précisions' })
    ).toBeVisible();
    await expect(
      canvas.getByText(
        'Si vous ne trouvez qu’une seule carte de terrain de base, elle arrive sur le champ de bataille engagée.'
      )
    ).toBeVisible();
    await userEvent.click(canvas.getByRole('link', { name: 'Règles (1)' }));
    await expect(canvas.getByRole('heading', { name: 'Règles et précisions' })).toHaveFocus();
    await expect(canvas.getByRole('link', { name: /Précisions sur Scryfall/ })).toHaveAttribute(
      'href',
      'https://scryfall.com/card/m21/177/cultivate#rulings'
    );
  },
};

export const FineIncense: Story = { args: { auraStyle: 'ribbon', smokeStyle: 'incense' } };
export const DiffuseMist: Story = { args: { auraStyle: 'ribbon', smokeStyle: 'mist' } };
export const ArcaneSmoke: Story = { args: { auraStyle: 'ribbon', smokeStyle: 'arcane' } };

export const PointerRepulsion: Story = {
  args: { auraStyle: 'ribbon' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole('button', { name: 'Consulter Birds of Paradise' });
    await userEvent.hover(trigger);
    const surface = canvasElement.querySelector<HTMLCanvasElement>('canvas[data-shader-state]');
    if (surface?.dataset['shaderState'] !== 'ready') return;
    await waitFor(() => expect(surface).toHaveAttribute('data-shader-active', 'true'));
    const bounds: DOMRect = surface.getBoundingClientRect();
    await userEvent.pointer({
      target: trigger,
      coords: {
        clientX: bounds.left + bounds.width * 0.3,
        clientY: bounds.top + bounds.height * 0.6,
      },
    });
    const gl = surface.getContext('webgl');
    if (!gl) throw new globalThis.Error('Lost shader context');
    const program = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram | null;
    if (!program) throw new globalThis.Error('Missing shader program');
    const location = gl.getUniformLocation(program, 'u_pointer');
    if (!location) throw new globalThis.Error('Missing pointer uniform');
    await waitFor(async () => {
      const pointer = gl.getUniform(program, location) as Float32Array;
      await expect(pointer[2]).toBeGreaterThan(0.25);
      await expect(pointer[0]).toBeGreaterThan(0);
      await expect(pointer[0]).toBeLessThan(1);
    });
    await userEvent.unhover(trigger);
    await waitFor(() => expect(surface).toHaveAttribute('data-shader-active', 'false'));
  },
};

export const InlineFilterChips: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Couleurs' }));
    const popup = within(await within(document.body).findByRole('dialog'));
    await userEvent.click(popup.getByRole('button', { name: 'Vert' }));
    await userEvent.keyboard('{Escape}');
    await userEvent.click(canvas.getByRole('button', { name: 'Retirer le filtre Vert' }));
    await expect(
      canvas.queryByRole('button', { name: 'Retirer le filtre Vert' })
    ).not.toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Consulter Counterspell' })).toBeVisible();
  },
};
export const EditionTooltip: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole('button', { name: 'Consulter Birds of Paradise' });
    const card = trigger.closest('li');
    if (!card) throw new globalThis.Error('Missing card');
    const code = within(card).getByRole('button', { name: 'MSC · Marvel Super Heroes Commander' });
    trigger.focus();
    await userEvent.tab();
    await expect(code).toHaveFocus();
    await expect(await within(document.body).findByRole('tooltip')).toHaveTextContent(
      'Marvel Super Heroes Commander'
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(within(document.body).queryByRole('tooltip')).not.toBeInTheDocument()
    );
  },
};

export const CompactManaChips: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Couleurs' }));
    const popup = within(await within(document.body).findByRole('dialog'));
    for (const name of ['Blanc', 'Bleu', 'Noir', 'Rouge', 'Vert']) {
      await userEvent.click(popup.getByRole('button', { name }));
    }
    await userEvent.keyboard('{Escape}');
    const chip = canvas
      .getByRole('button', { name: 'Retirer le filtre Bleu' })
      .closest('[data-slot=tag]');
    if (!chip) throw new globalThis.Error('Missing mana chip');
    if (globalThis.matchMedia('(min-width: 768px)').matches)
      await expect(chip.getBoundingClientRect().height).toBeLessThanOrEqual(28);
    await userEvent.keyboard('{Tab}');
    const search = canvas.getByRole('textbox', { name: 'Rechercher des cartes' });
    search.focus();
    await expect(getComputedStyle(search).getPropertyValue('--tw-ring-offset-width')).toBe('0px');
  },
};
export const CardEditions: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole('button', { name: 'Consulter Birds of Paradise' })
    );
    await userEvent.click(await canvas.findByRole('link', { name: 'Voir les éditions' }));
    await expect(await canvas.findByRole('heading', { name: 'Éditions' })).toBeVisible();
    await expect(canvas.getByText('Magic 2011')).toBeVisible();
    await expect(canvas.getByRole('button', { name: /M11 #165/ })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Retour à la carte' }));
    await expect(await canvas.findByRole('heading', { name: 'Birds of Paradise' })).toBeVisible();
  },
};
export const MobileCardEditions: Story = { ...CardEditions, ...Mobile, play: CardEditions.play };

export const RecentSearchSuggestions: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const wide = globalThis.matchMedia('(min-width: 768px)').matches;
    const search = await canvas.findByRole('textbox', { name: 'Rechercher des cartes' });
    await userEvent.click(search);
    if (!wide) {
      await expect(within(document.body).queryByRole('dialog')).not.toBeInTheDocument();
      await userEvent.click(canvas.getByRole('button', { name: 'Dernières recherches' }));
    }
    const popup = await within(document.body).findByRole('dialog', {
      name: 'Dernières recherches',
    });
    await waitFor(() => expect(popup).toBeVisible());
    if (wide) {
      await expect(search).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}{Enter}');
    } else await userEvent.click(within(popup).getByRole('button', { name: 'Cultivate' }));
    await expect(search).toHaveValue('Cultivate');
    await expect(canvas.getByRole('button', { name: 'Consulter Cultivate' })).toBeVisible();
  },
};
export const MobileRecentSearchSuggestions: Story = {
  ...RecentSearchSuggestions,
  ...Mobile,
  play: RecentSearchSuggestions.play,
};
export const ManaComparison: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const panel = await within(document.body).findByRole('dialog', { name: 'Filtres' });
    await waitFor(() =>
      expect(panel.getAnimations().some((animation) => animation.playState === 'running')).toBe(
        false
      )
    );
    const dialog = within(panel);
    const value = dialog.getByRole('textbox', { name: 'Valeur de mana' });
    value.scrollIntoView({ block: 'center' });
    const increment = dialog.getByRole('button', { name: 'Augmenter la valeur de mana' });
    await userEvent.click(increment);
    await userEvent.click(increment);
    await userEvent.click(increment);
    await expect(value).toHaveValue('2');
    await userEvent.click(increment);
    await expect(value).toHaveValue('3');
    await userEvent.click(dialog.getByRole('button', { name: 'Diminuer la valeur de mana' }));
    await expect(value).toHaveValue('2');
    const wide = globalThis.matchMedia('(min-width: 768px)').matches;
    if (wide) {
      await userEvent.click(dialog.getByRole('combobox', { name: 'Comparaison de mana' }));
      const option = await within(document.body).findByRole('option', { name: 'Au moins' });
      await waitFor(async () => {
        const { x, y, width, height }: DOMRect = option.getBoundingClientRect();
        await expect(
          option.contains(document.elementFromPoint(x + width / 2, y + height / 2))
        ).toBe(true);
      });
      await userEvent.click(option);
    } else await userEvent.click(dialog.getByRole('button', { name: 'Au moins' }));
    await userEvent.click(dialog.getByRole('button', { name: /Voir .* cartes?/ }));
    await (wide
      ? expect(canvas.getByText('Mana ≥ 2')).toBeVisible()
      : expect(canvas.queryByText('Mana ≥ 2')).not.toBeInTheDocument());
    await expect(
      canvas.queryByRole('button', { name: 'Consulter Birds of Paradise' })
    ).not.toBeInTheDocument();
    if (wide)
      await userEvent.click(canvas.getByRole('button', { name: 'Retirer le filtre Mana ≥ 2' }));
    else {
      await userEvent.click(canvas.getByRole('button', { name: 'Filtres' }));
      const sheet = within(await within(document.body).findByRole('dialog', { name: 'Filtres' }));
      await userEvent.click(sheet.getByRole('button', { name: 'Réinitialiser' }));
      await userEvent.click(sheet.getByRole('button', { name: /Voir .* cartes?/ }));
    }
    await expect(canvas.getByRole('button', { name: 'Consulter Birds of Paradise' })).toBeVisible();
  },
};
export const MobileManaComparison: Story = {
  ...ManaComparison,
  ...Mobile,
  play: ManaComparison.play,
};

export const LightLoading: Story = { ...Loading, globals: { theme: 'light' } };
export const ErrorPreview: Story = { args: { state: 'error' } };
export const LightError: Story = { ...ErrorPreview, globals: { theme: 'light' } };
export const ListError: Story = { args: { state: 'error', initialView: 'list' } };
export const TableError: Story = { args: { state: 'error', initialView: 'table' } };

export const MobileFilterSheet: Story = {
  ...Mobile,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button', { name: 'Couleurs' })).not.toBeInTheDocument();
    await expect(canvas.queryByRole('combobox', { name: 'Rareté' })).not.toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: 'Images' })).not.toBeInTheDocument();
    await expect(canvasElement.querySelector('canvas')).not.toBeInTheDocument();
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const sheet = await within(document.body).findByRole('dialog', { name: 'Filtres' });
    await expect(sheet).toHaveAttribute('data-slot', 'drawer-content');
    await expect(document.querySelector('[data-slot=drawer-backdrop]')).toBeInTheDocument();
    const button = within(sheet).getByRole('button', { name: 'Rouge' });
    const pip = button.querySelector('[aria-hidden]');
    if (!pip) throw new globalThis.Error('Missing mana pip');
    const target: DOMRect = button.getBoundingClientRect();
    const glyph: DOMRect = pip.getBoundingClientRect();
    await expect(Math.abs(target.x + target.width / 2 - glyph.x - glyph.width / 2)).toBeLessThan(
      0.1
    );
    await expect(Math.abs(target.y + target.height / 2 - glyph.y - glyph.height / 2)).toBeLessThan(
      0.1
    );
    await userEvent.click(button);
    await userEvent.click(within(sheet).getByRole('button', { name: 'Fermer' }));
    await waitFor(() => expect(sheet).not.toBeInTheDocument());
    await expect(canvas.getByRole('button', { name: 'Consulter Lightning Bolt' })).toBeVisible();
    const trigger = canvas.getByRole('button', { name: 'Filtres' });
    await expect(trigger).toHaveAttribute('aria-description', '1 filtre actif');
    const count = within(trigger).getByText('1');
    await expect(getComputedStyle(count).backgroundColor).toMatch(/^rgb\(/);
    await expect(
      canvas.queryByRole('button', { name: 'Retirer le filtre Rouge' })
    ).not.toBeInTheDocument();
  },
};
export const SearchDismissal: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = await canvas.findByRole('textbox', { name: 'Rechercher des cartes' });
    await userEvent.click(input);
    await within(document.body).findByRole('dialog', { name: 'Dernières recherches' });
    await userEvent.click(canvas.getByRole('heading', { name: 'Cartes' }));
    await waitFor(() =>
      expect(
        within(document.body).queryByRole('dialog', { name: 'Dernières recherches' })
      ).not.toBeInTheDocument()
    );
    await expect(input).not.toHaveFocus();
  },
};

export const ConflictingFilters: Story = {
  ...Mobile,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = await canvas.findByRole('textbox', { name: 'Rechercher des cartes' });
    await userEvent.type(search, 'Lightning Bolt');
    await userEvent.click(canvas.getByRole('button', { name: 'Filtres' }));
    const panel = await within(document.body).findByRole('dialog', { name: 'Filtres' });
    const green = within(panel).getByRole('button', { name: 'Vert' });
    await userEvent.click(green);
    await expect(green).toHaveAttribute('aria-pressed', 'true');
    await expect(
      within(panel).getByRole('button', { name: 'Retirer le filtre Vert' })
    ).toBeVisible();
    await userEvent.click(within(panel).getByRole('button', { name: 'Fermer' }));
    await waitFor(() => expect(panel).not.toBeInTheDocument());
    await userEvent.click(canvas.getByRole('button', { name: 'Retirer le filtre Vert' }));
    await expect(search).toHaveValue('Lightning Bolt');
    await expect(canvas.getByText('4 originaux')).toBeVisible();
    await expect(canvas.getByText('1 proxy')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Voir le deck' }));
    const usage = await within(document.body).findByRole('dialog', {
      name: 'Lightning Bolt · 1 deck',
    });
    await userEvent.click(within(usage).getByRole('button', { name: 'Fermer' }));
    await waitFor(() => expect(usage).not.toBeInTheDocument());
    await userEvent.click(canvas.getByRole('button', { name: 'Consulter Lightning Bolt' }));
    await expect(
      await canvas.findByText('Aucune précision complémentaire pour cette carte.')
    ).toBeVisible();
  },
};
export const ComparePrintings: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Consulter Cultivate' }));
    await expect(await canvas.findByRole('link', { name: 'Règles (1)' })).toHaveAttribute(
      'href',
      '#card-rulings-title'
    );
    await userEvent.click(canvas.getByRole('link', { name: 'Voir les éditions' }));
    const first = await canvas.findByRole('button', { name: /M21 #177/ });
    const second = canvas.getByRole('button', { name: /M21 #317/ });
    await expect(first.querySelector('img')?.src).not.toEqual(second.querySelector('img')?.src);
    await userEvent.click(second);
    const preview = await within(document.body).findByRole('dialog', { name: /M21 #317/ });
    await expect(within(preview).getByRole('img')).toHaveAttribute(
      'src',
      '/prototype-cards/print-m21-317.jpg'
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(preview).not.toBeInTheDocument());
    await expect(second).toHaveFocus();
  },
};
export const MobileComparePrintings: Story = { ...ComparePrintings, ...Mobile };
export const MobileOracle: Story = {
  ...Mobile,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Consulter Cultivate' }));
    const zoom = await canvas.findByRole('button', { name: 'Agrandir Cultivate' });
    await userEvent.click(zoom);
    const sheet = await within(document.body).findByRole('dialog', { name: 'Agrandir Cultivate' });
    await userEvent.click(within(sheet).getByRole('button', { name: 'Fermer' }));
    await waitFor(() => expect(sheet).not.toBeInTheDocument());
    await expect(zoom).toHaveFocus();
  },
};

function folioState(
  target: 'detailState' | 'editionsState',
  state: Exclude<BrowserState, 'ready'>
): Story {
  return {
    args: { [target]: state },
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await userEvent.click(await canvas.findByRole('button', { name: 'Consulter Cultivate' }));
      if (target === 'editionsState')
        await userEvent.click(await canvas.findByRole('link', { name: 'Voir les éditions' }));
      if (state === 'loading') {
        await waitFor(() =>
          expect(canvasElement.querySelector('[data-folio-loading]')).toHaveAttribute('inert')
        );
        await expect(
          canvasElement.querySelector('[data-folio-loading] img')
        ).not.toBeInTheDocument();
        await expect(
          canvas.getByRole('button', {
            name: target === 'detailState' ? 'Retour aux résultats' : 'Retour à la carte',
          })
        ).toBeVisible();
        if (target === 'detailState') {
          const legalities = canvasElement.querySelector('[aria-labelledby="format-title"]');
          const projection = legalities?.closest('[data-folio-loading]');
          await expect(projection).toHaveAttribute('inert');
          await expect(projection).toHaveAttribute('aria-hidden', 'true');
          await expect(canvas.queryByRole('region', { name: 'Légalités' })).not.toBeInTheDocument();
          const disclosure = legalities?.querySelector('button');
          if (!disclosure) throw new globalThis.Error('Missing pending legality disclosure');
          disclosure.focus();
          await expect(disclosure).not.toHaveFocus();
          const status = legalities?.querySelector('dd');
          if (!status) throw new globalThis.Error('Missing pending legality placeholder');
          await expect(getComputedStyle(status).color).toBe('rgba(0, 0, 0, 0)');
        }
      } else {
        await expect(await canvas.findByRole(state === 'error' ? 'alert' : 'status')).toBeVisible();
      }
    },
  };
}

export const DetailLoading: Story = folioState('detailState', 'loading');
export const DetailEmpty: Story = folioState('detailState', 'empty');
export const DetailError: Story = folioState('detailState', 'error');
export const EditionsLoading: Story = folioState('editionsState', 'loading');
export const EditionsEmpty: Story = folioState('editionsState', 'empty');
export const EditionsError: Story = folioState('editionsState', 'error');
export const MobileDetailLoading: Story = { ...DetailLoading, ...Mobile };
export const MobileDetailEmpty: Story = { ...DetailEmpty, ...Mobile };
export const MobileDetailError: Story = { ...DetailError, ...Mobile };
export const MobileEditionsLoading: Story = { ...EditionsLoading, ...Mobile };
export const MobileEditionsEmpty: Story = { ...EditionsEmpty, ...Mobile };
export const MobileEditionsError: Story = { ...EditionsError, ...Mobile };

export const ManaPanels: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = await canvas.findByRole('button', { name: 'Consulter Birds of Paradise' });
    await userEvent.hover(card);
    await expect(canvasElement.querySelector('canvas')).not.toBeInTheDocument();
    const tint = card.closest('li')?.querySelector('.card-result-decoration');
    if (!tint) throw new globalThis.Error('Missing mana panel');
    await expect(getComputedStyle(tint).backgroundImage).toContain('linear-gradient');
    await expect(canvasElement.querySelector('.card-mana-ribbon')).not.toBeInTheDocument();
  },
};

export const Legalities: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      await canvas.findByRole('textbox', { name: 'Rechercher des cartes' }),
      'Sol Ring'
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Consulter Sol Ring' }));
    const section = await canvas.findByRole('region', { name: 'Légalités' });
    const formats = within(section);
    await expect(formats.getAllByRole('term')).toHaveLength(
      globalThis.matchMedia('(min-width: 768px)').matches ? 6 : 3
    );
    const toggle = formats.getByRole('button', { name: 'Voir les 23 formats' });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(formats.getAllByRole('term')).toHaveLength(23);
    for (const [name, status] of [
      ['Commander', 'Autorisée'],
      ['Standard', 'Non autorisée'],
      ['Legacy', 'Bannie'],
      ['Vintage', 'Limitée à 1'],
    ] as const) {
      await expect(formats.getByText(name).parentElement).toHaveTextContent(status);
    }
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    section.scrollIntoView({ block: 'center' });
  },
};
export const MobileLegalities: Story = { ...Legalities, ...Mobile };

export const AdvancedCriteria: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const dialog = within(await within(document.body).findByRole('dialog', { name: 'Filtres' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Plus de critères' }));
    await userEvent.click(dialog.getByRole('combobox', { name: 'Jouable en' }));
    await userEvent.click(await within(document.body).findByRole('option', { name: 'Standard' }));
    await userEvent.click(dialog.getByRole('button', { name: /Voir .* cartes?/ }));
    await expect(
      canvas.queryByRole('button', { name: 'Consulter Sol Ring' })
    ).not.toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'Retirer le filtre Jouable en' })
    ).toBeVisible();
  },
};

export const SortPopover: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Trier les cartes' }));
    const panel = within(
      await within(document.body).findByRole('dialog', { name: 'Trier les cartes' })
    );
    const descending = panel.getByRole('button', { name: 'Décroissant' });
    const ascending = panel.getByRole('button', { name: 'Croissant' });
    await expect(descending.getBoundingClientRect().height).toBe(
      ascending.getBoundingClientRect().height
    );
    await expect(descending.getBoundingClientRect().top).toBe(
      ascending.getBoundingClientRect().top
    );
    await userEvent.click(descending);
    await expect(descending).toHaveAttribute('aria-pressed', 'true');
    const price = panel.getByRole('button', { name: 'Prix' });
    await expect(price.querySelector('svg')).toBeInTheDocument();
    await userEvent.click(price);
    const trigger = canvas.getByRole('button', { name: 'Trier les cartes' });
    await expect(trigger).toHaveTextContent('TrierPrix');
    await expect(trigger).toHaveAccessibleDescription('Prix · Décroissant');
    await userEvent.click(trigger);
    await expect(
      within(
        await within(document.body).findByRole('dialog', { name: 'Trier les cartes' })
      ).getByRole('button', { name: 'Prix' })
    ).toHaveAttribute('aria-pressed', 'true');
  },
};

export const FilterPanelReview: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const dialog = within(await within(document.body).findByRole('dialog', { name: 'Filtres' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Plus de critères' }));
    await expect(dialog.getByRole('combobox', { name: 'Édition' })).toBeVisible();
  },
};

export const MobileSortDirection: Story = {
  ...Mobile,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: /Trier les cartes/ }));
    const sheet = within(
      await within(document.body).findByRole('dialog', { name: 'Trier les cartes' })
    );
    await expect(sheet.getByRole('button', { name: 'Croissant' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await userEvent.click(sheet.getByRole('button', { name: 'Décroissant' }));
    await userEvent.click(sheet.getByRole('button', { name: 'Prix' }));
    await expect(
      await canvas.findByRole('button', { name: /Trier les cartes · Prix · Décroissant/ })
    ).toBeVisible();
  },
};

export const GalleryAlignment: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const buttons = await canvas.findAllByRole('button', { name: /^Consulter / });
    const cards = buttons.map((button) => button.closest('li')).filter((card) => card !== null);
    await expect(cards.length).toBeGreaterThan(1);
    await expect(
      new Set(cards.map((card) => Math.round(card.getBoundingClientRect().height))).size
    ).toBe(1);
  },
};

export const EditionSearch: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const dialog = within(await within(document.body).findByRole('dialog', { name: 'Filtres' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Plus de critères' }));
    const input = dialog.getByRole('combobox', { name: 'Édition' });
    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, 'found');
    const option = await dialog.findByRole('option', { name: 'Foundations' });
    await expect(option.querySelector('img')).toHaveAttribute('src', '/prototype-sets/fdn.svg');
  },
};

export const RarityOnSurface: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const panel = await within(document.body).findByRole('dialog', { name: 'Filtres' });
    const trigger = within(panel).getByRole('combobox', { name: 'Rareté' });
    await userEvent.click(trigger);
    const option = await within(document.body).findByRole('option', { name: 'Rare' });
    await expect(option.querySelector('polygon')).toBeInTheDocument();
    await userEvent.click(option);
    await expect(trigger).toHaveTextContent('Rare');
    await expect(trigger.querySelector('polygon')).toBeInTheDocument();
    await userEvent.click(trigger);
  },
};
export const LightRarityOnSurface: Story = { ...RarityOnSurface, globals: { theme: 'light' } };

export const AdvancedProperties: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const panel = within(await within(document.body).findByRole('dialog', { name: 'Filtres' }));
    await userEvent.click(panel.getByRole('button', { name: 'Plus de critères' }));
    await userEvent.click(panel.getByRole('button', { name: 'Identité · Vert' }));
    await userEvent.click(panel.getByRole('button', { name: 'Foil' }));
    const input = panel.getByRole('textbox', { name: 'Force' });
    await userEvent.type(input, '0');
    await expect(input).toHaveValue('0');
  },
};
export const MobileAdvancedProperties: Story = { ...AdvancedProperties, ...Mobile };
export const LightAdvancedProperties: Story = {
  ...AdvancedProperties,
  globals: { theme: 'light' },
};

export const KeywordSuggestions: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const panel = within(await within(document.body).findByRole('dialog', { name: 'Filtres' }));
    await userEvent.click(panel.getByRole('button', { name: 'Plus de critères' }));
    await userEvent.click(panel.getByRole('button', { name: 'Créature' }));
    await userEvent.click(panel.getByRole('button', { name: 'Vol' }));
    const oracle = panel.getByRole('textbox', { name: 'Texte Oracle' });
    await expect(oracle).toHaveValue('');
    await expect(panel.getByRole('button', { name: 'Retirer Vol' })).toBeVisible();
    await userEvent.type(oracle, 'add');
    await userEvent.keyboard('{Enter}');
    await expect(panel.getByRole('button', { name: 'Retirer add' })).toBeVisible();
    await userEvent.click(panel.getByRole('button', { name: 'Retirer add' }));
    await userEvent.click(panel.getByRole('button', { name: 'Voir 1 carte' }));
    await expect(canvas.getByRole('button', { name: 'Consulter Birds of Paradise' })).toBeVisible();
    await expect(
      canvas.queryByRole('button', { name: 'Consulter Counterspell' })
    ).not.toBeInTheDocument();
  },
};
export const MobileKeywordSuggestions: Story = { ...KeywordSuggestions, ...Mobile };

export const MobileCardTitle: Story = {
  ...Mobile,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = await canvas.findByRole('textbox', { name: 'Rechercher des cartes' });
    await userEvent.type(search, 'Tireless Provisioner');
    await userEvent.click(canvas.getByRole('button', { name: 'Consulter Tireless Provisioner' }));
    const heading = await canvas.findByRole('heading', { level: 1, name: 'Tireless Provisioner' });
    await expect(heading).toHaveAttribute('title', 'Tireless Provisioner');
    const cardImage = canvasElement.querySelector('[data-card-detail-image]');
    await expect(cardImage).toBeVisible();
    if (cardImage)
      await expect(heading.getBoundingClientRect().top).toBeGreaterThan(
        cardImage.getBoundingClientRect().bottom
      );
    await expect(getComputedStyle(heading).textOverflow).toBe('ellipsis');
    const mana = heading.parentElement?.querySelector('[role=img]');
    await expect(mana).toBeVisible();
    if (mana) {
      const titleBox: DOMRect = heading.getBoundingClientRect();
      const manaBox: DOMRect = mana.getBoundingClientRect();
      await expect(manaBox.left).toBeGreaterThanOrEqual(titleBox.right);
      await expect(
        Math.abs((titleBox.top + titleBox.bottom) / 2 - (manaBox.top + manaBox.bottom) / 2)
      ).toBeLessThan(2);
    }
  },
};

export const InvalidPriceRange: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const root = await within(document.body).findByRole('dialog', { name: 'Filtres' });
    const panel = within(root);
    await userEvent.click(panel.getByRole('button', { name: 'Plus de critères' }));
    const min = panel.getByRole('textbox', { name: 'Prix min. (€)' });
    const max = panel.getByRole('textbox', { name: 'Prix max. (€)' });
    await userEvent.type(min, '20');
    await userEvent.type(max, '5');
    await expect(min).toHaveAttribute('aria-invalid', 'true');
    await expect(panel.getByRole('alert')).toHaveTextContent(
      'Le prix minimum doit être inférieur ou égal au prix maximum.'
    );
    const apply = root.querySelector('[data-slot=drawer-footer] button:last-child');
    await expect(apply).toBeDisabled();
    await userEvent.clear(min);
    await expect(panel.queryByRole('alert')).not.toBeInTheDocument();
    await expect(apply).not.toBeDisabled();
  },
};
export const MobileInvalidPriceRange: Story = { ...InvalidPriceRange, ...Mobile };
export const LongKeywordFilter: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Filtres' }));
    const root = await within(document.body).findByRole('dialog', { name: 'Filtres' });
    const panel = within(root);
    await userEvent.click(panel.getByRole('button', { name: 'Plus de critères' }));
    await userEvent.type(
      panel.getByRole('textbox', { name: 'Texte Oracle' }),
      'creature'.repeat(18),
      { delay: 0 }
    );
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await userEvent.keyboard('{Escape}');
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};
