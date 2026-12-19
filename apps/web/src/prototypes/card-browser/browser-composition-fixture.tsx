import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { TooltipProvider } from '@decksmith/web-ui';
import appI18n from '../../i18n';
import {
  useBrowserController,
  type BrowserBindings,
} from './use-browser-controller/use-browser-controller';

const frenchI18n = appI18n.cloneInstance({ lng: 'fr' });

function Controller({
  children,
  options,
}: {
  children: (model: BrowserBindings) => ReactNode;
  options: Parameters<typeof useBrowserController>[0];
}) {
  const model = useBrowserController(options);
  return (
    <TooltipProvider>
      <main className="w-full max-w-5xl p-5">
        <h1 id="browser-title" tabIndex={-1}>
          Cartes
        </h1>
        {children(model)}
        <output
          aria-label="Local criteria"
          className="mt-4 block break-all text-xs text-text-muted"
        >
          {JSON.stringify({
            ...model.filters,
            descending: model.descending,
            page: model.page,
            view: model.view,
            selected: model.selected?.name,
          })}
        </output>
      </main>
    </TooltipProvider>
  );
}

/** Story-only providers and the real local controller for isolated screen compositions. */
export function BrowserCompositionFixture({
  children,
  ...options
}: Parameters<typeof useBrowserController>[0] & {
  children: (model: BrowserBindings) => ReactNode;
}) {
  return (
    <I18nextProvider i18n={frenchI18n}>
      <Controller options={options}>{children}</Controller>
    </I18nextProvider>
  );
}
