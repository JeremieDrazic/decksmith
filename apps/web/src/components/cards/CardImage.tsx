import { ImageOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Text } from '@decksmith/web-ui';

/**
 * A card's print image at the MTG card aspect ratio (488×680), with a matching
 * "image unavailable" fallback so a missing image keeps the cell's geometry.
 * Mirrors the reviewed reference's `CardImage`. The image is decorative (the card
 * name labels the cell), so its `alt` is empty.
 *
 * @param imageUrl - The print image URL, or null when none is available.
 * @param className - Classes applied to both the image and the fallback (rounding,
 *   shadow, width from the caller).
 * @param priority - Load eagerly at high fetch priority instead of lazily. Set it for the
 *   likely LCP image (the first result) so it is not delayed behind lazy loading; leave it
 *   off for the rest, which load lazily as they scroll into view.
 */
export function CardImage({
  imageUrl,
  className,
  priority = false,
}: {
  imageUrl: string | null;
  className: string;
  priority?: boolean;
}) {
  const { t } = useTranslation('common');

  if (imageUrl === null) {
    return (
      <span
        className={`flex aspect-[488/680] flex-col items-center justify-center gap-3 bg-surface-raised ${className}`}
      >
        <ImageOff className="size-6 text-text-muted" aria-hidden="true" />
        <Text size="xs" tone="muted">
          {t('cardBrowser.noImage')}
        </Text>
      </span>
    );
  }

  return (
    // `bg-surface-raised` fills the (aspect-reserved) box while the image loads, matching the
    // "no image" fallback. When the result set changes — a reset or a filter — the tiles get new
    // keys, so brand-new `<img>`s mount with an uncached `src`; without a background they would be
    // transparent gaps until each decoded, blanking the grid for a frame. The card crop matches
    // this box's aspect exactly, so the background is hidden once the image has loaded.
    <img
      src={imageUrl}
      alt=""
      width={488}
      height={680}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      className={`aspect-[488/680] w-full bg-surface-raised object-contain ${className}`}
    />
  );
}
