import { ZoomIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from '@decksmith/web-ui';

/** Opens an accessible print zoom sheet from the illustration. */
export function PrintPreview({
  src,
  label,
  children,
}: {
  src: string;
  label: string;
  children: React.ReactNode;
}) {
  const { t } = useTranslation('common');
  return (
    <Drawer side="bottom">
      <DrawerTrigger
        aria-label={label}
        className="relative block cursor-zoom-in rounded-surface outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
      >
        {children}
        <span
          className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-full bg-surface-raised text-text shadow-popover"
          aria-hidden="true"
        >
          <ZoomIn className="size-4" />
        </span>
      </DrawerTrigger>
      <DrawerContent
        closeLabel={t('actions.close')}
        className="mx-auto max-h-[96dvh] max-w-lg px-3 pb-4"
      >
        <DrawerTitle className="sr-only">{label}</DrawerTitle>
        <img
          src={src}
          alt={label}
          width={488}
          height={680}
          className="mx-auto max-h-[calc(96dvh-5rem)] w-full rounded-surface object-contain"
        />
      </DrawerContent>
    </Drawer>
  );
}
