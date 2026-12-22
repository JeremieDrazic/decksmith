import { Badge } from '@decksmith/web-ui';
import { Check, Copy } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { PrototypeCard } from './card-browser.types';

/** Consistent collection counts across the local browser and card detail. */
export function CardCopyBadges({
  card,
  compact = false,
}: {
  card: PrototypeCard;
  compact?: boolean;
}) {
  const { t } = useTranslation('common');
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {card.owned > 0 ? (
        <Badge
          data-result-placeholder="badge"
          title={t('cardBrowser.originalCount', { count: card.owned })}
          size={compact ? 'sm' : 'md'}
          tone="success"
        >
          <Check aria-hidden="true" />
          <span className={compact ? 'sr-only' : undefined}>
            {t('cardBrowser.originalCount', { count: card.owned })}
          </span>
          {compact ? <span aria-hidden="true">{card.owned}</span> : null}
        </Badge>
      ) : null}
      {card.proxies > 0 ? (
        <Badge
          data-result-placeholder="badge"
          title={t('cardBrowser.proxyCount', { count: card.proxies })}
          size={compact ? 'sm' : 'md'}
          tone="accent"
        >
          <Copy aria-hidden="true" />
          <span className={compact ? 'sr-only' : undefined}>
            {t('cardBrowser.proxyCount', { count: card.proxies })}
          </span>
          {compact ? <span aria-hidden="true">{card.proxies}</span> : null}
        </Badge>
      ) : null}
    </span>
  );
}
