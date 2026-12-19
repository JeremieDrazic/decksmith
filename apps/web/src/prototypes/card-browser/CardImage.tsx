import { ImageOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Skeleton, Text } from '@decksmith/web-ui';
import type { PrototypeCard } from './card-browser.types';

/** Keeps the card image, skeleton and missing-image fallback at the same aspect ratio. */
export function CardImage({
  card,
  className,
  loading = false,
}: {
  card: PrototypeCard;
  className: string;
  loading?: boolean;
}) {
  const { t } = useTranslation('common');
  if (loading)
    return (
      <Skeleton
        data-result-image
        data-result-placeholder="image"
        className={`aspect-[488/680] ${className}`}
      />
    );
  return card.imageUrl ? (
    <img
      src={card.imageUrl}
      alt=""
      data-result-image
      data-result-placeholder="image"
      width={488}
      height={680}
      loading="lazy"
      className={`object-contain ${className}`}
    />
  ) : (
    <span
      className={`flex aspect-[488/680] flex-col items-center justify-center gap-3 rounded-surface bg-surface-raised ${className}`}
    >
      <ImageOff className="size-6 text-text-muted" aria-hidden="true" />
      <Text size="xs" tone="muted">
        {t('cardBrowser.noImage')}
      </Text>
    </span>
  );
}
