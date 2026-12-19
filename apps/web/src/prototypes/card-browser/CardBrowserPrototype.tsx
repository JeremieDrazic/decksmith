import { TooltipProvider, Heading, Text } from '@decksmith/web-ui';
import { CardDetail } from './CardDetail';
import { useBrowserController } from './use-browser-controller/use-browser-controller';
import { BrowserSearchField } from './BrowserSearchField';
import { BrowserResultsToolbar } from './BrowserResultsToolbar';
import { BrowserResultState } from './BrowserResultState';
import { BrowserPagination } from './BrowserPagination';
/** Storybook-only local screen reference using the real shell and shared controls. */
export function CardBrowserPrototype(props: Parameters<typeof useBrowserController>[0]) {
  const model = useBrowserController(props);
  const { t, selected, wide, backToResults, detailState, editionsState } = model;
  return (
    <TooltipProvider>
      <main className="@container/browser mx-auto w-full max-w-400 pb-6 md:px-6 xl:px-10">
        {selected ? (
          <CardDetail
            card={selected}
            onBack={backToResults}
            detailState={detailState}
            editionsState={editionsState}
          />
        ) : null}
        <section hidden={selected !== null} aria-labelledby="browser-title">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-4 md:mb-7">
            <div>
              <Heading
                as="h1"
                id="browser-title"
                size={wide ? '4xl' : '2xl'}
                tabIndex={-1}
                className="outline-none"
              >
                {t('cardBrowser.title')}
              </Heading>
              <Text as="p" size="sm" tone="muted" className="mt-2 hidden md:block">
                {t('cardBrowser.subtitle')}
              </Text>
            </div>
          </div>

          <BrowserSearchField model={model} />
          <BrowserResultsToolbar model={model} />
          <BrowserResultState model={model} />
          <BrowserPagination model={model} />
        </section>
      </main>
    </TooltipProvider>
  );
}
