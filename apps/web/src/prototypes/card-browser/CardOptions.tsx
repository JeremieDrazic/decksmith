import { Ellipsis, Eye, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  IconButton,
  ResponsiveMenu,
  ResponsiveMenuContent,
  ResponsiveMenuItem,
  ResponsiveMenuSeparator,
  ResponsiveMenuTrigger,
} from '@decksmith/web-ui';
import type { PrototypeCard } from './card-browser.types';

/** Shares local card actions between the desktop menu and mobile sheet. */
export function CardOptions({
  card,
  saved,
  onToggle,
  onSelect,
}: {
  card: PrototypeCard;
  saved: boolean;
  onToggle: () => void;
  onSelect: () => void;
}) {
  const { t } = useTranslation('common');
  return (
    <ResponsiveMenu>
      <ResponsiveMenuTrigger
        render={
          <IconButton
            icon={<Ellipsis />}
            aria-label={t('cardBrowser.optionsFor', { name: card.name })}
            size="sm"
            className="min-h-11 min-w-11 shrink-0 md:min-h-8 md:min-w-8"
          />
        }
      />
      <ResponsiveMenuContent
        closeLabel={t('actions.close')}
        title={t('cardBrowser.optionsFor', { name: card.name })}
      >
        <ResponsiveMenuItem onClick={() => requestAnimationFrame(onSelect)}>
          <Eye className="size-4" aria-hidden="true" />
          {t('cardBrowser.viewCard')}
        </ResponsiveMenuItem>
        <ResponsiveMenuSeparator />
        <ResponsiveMenuItem onClick={onToggle}>
          <Star className="size-4" aria-hidden="true" />
          {saved ? t('cardBrowser.unmarkReview') : t('cardBrowser.markReview')}
        </ResponsiveMenuItem>
      </ResponsiveMenuContent>
    </ResponsiveMenu>
  );
}
