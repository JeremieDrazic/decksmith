import { ArrowLeft } from 'lucide-react';
import { Text } from '@decksmith/web-ui';
import type { FolioBindings } from './use-folio-model/use-folio-model';

/** Provides a compact return action that uses the parent navigation contract. */
export function CardBackNavigation({ model }: { model: FolioBindings }) {
  const { t, onBack } = model;
  return (
    <nav aria-label={t('cardBrowser.cardNavigation')} className="-mt-3 mb-1 lg:mt-0 lg:mb-4">
      <button
        type="button"
        aria-label={t('cardBrowser.back')}
        onClick={onBack}
        className="inline-flex min-h-11 items-center gap-2 rounded-interactive text-text-muted outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-border-focus md:min-h-6"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        <Text size="xs">{t('cardBrowser.backShort')}</Text>
      </button>
    </nav>
  );
}
