import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, DrawerClose } from '@decksmith/web-ui';

/**
 * The actions of the filter drawer's footer: Reset, shown while a filter is active, and the
 * confirm button, which closes the drawer and says how many cards it will show.
 *
 * Resetting unmounts the Reset button (the active count reaches zero), so focus moves to the
 * always-present confirm button and never falls to the document body (WCAG 2.4.3).
 *
 * Rendered inside a `Drawer`: the confirm button is its close.
 *
 * @param activeCount - The number of active filters; Reset shows above 0.
 * @param resultCount - The number of results the current filters produce.
 * @param onReset - Clears every filter.
 */
export function CardFilterFooter({
  activeCount,
  resultCount,
  onReset,
}: {
  activeCount: number;
  resultCount: number;
  onReset: () => void;
}) {
  const { t } = useTranslation('common');
  const showResultsRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      {activeCount > 0 ? (
        <Button
          variant="ghost"
          onClick={() => {
            onReset();
            showResultsRef.current?.focus();
          }}
          size="sm"
          touch
          className="px-2"
        >
          {t('cardBrowser.reset')}
        </Button>
      ) : null}
      <DrawerClose render={<Button ref={showResultsRef} size="sm" touch className="px-3" />}>
        {t('cardBrowser.showResults', { count: resultCount })}
      </DrawerClose>
    </>
  );
}
