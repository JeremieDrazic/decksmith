import { X } from 'lucide-react';
import { memo, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  IconButton,
} from '@decksmith/web-ui';

/**
 * The shell of the "Filters" entry point, mirroring the reviewed reference
 * (`BrowserFilterPanel`): a trigger opening a drawer — from the right on wide viewports, from the
 * bottom on narrow ones — with a titled header, a scrollable body and a footer bar that stays
 * outside the scroll.
 *
 * It lays the panel out and knows nothing of the filters: every part that shows them is a slot.
 * So the shell does not render when a filter or the result count changes; only the parts that
 * show the change do (coding-rules.md § Connected components).
 *
 * @param trigger - The button that opens the drawer (`CardFiltersTrigger`); the drawer adds its
 *   trigger props to it.
 * @param status - The live result count, in the header (`CardFilterResultStatus`).
 * @param footer - The footer's actions (`CardFilterFooter`).
 * @param children - The filter controls (`CardFilterControls`).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the drawer's side never flashes the mobile shape on a desktop reload.
 */
export const CardFilterDrawer = memo(function CardFilterDrawer({
  trigger,
  status,
  footer,
  children,
  wide,
}: {
  trigger: ReactElement<Record<string, unknown>>;
  status: ReactNode;
  footer: ReactNode;
  children: ReactNode;
  wide: boolean;
}) {
  const { t } = useTranslation('common');

  return (
    <Drawer side={wide ? 'right' : 'bottom'}>
      <DrawerTrigger render={trigger} />
      <DrawerContent closeLabel={t('actions.close')} showCloseButton={false}>
        {/* On a sub-page its breadcrumb ("Filters › Keyword") takes this bar's place, and the count
            stays in the Show button below. */}
        <DrawerHeader>
          <DrawerTitle>{t('cardBrowser.filters')}</DrawerTitle>
          {status}
          {wide ? (
            <DrawerClose
              render={
                <IconButton icon={<X />} aria-label={t('cardBrowser.closeFilters')} size="sm" />
              }
            />
          ) : null}
        </DrawerHeader>
        <DrawerBody className="scroll-py-3">{children}</DrawerBody>
        <DrawerFooter variant="bar">{footer}</DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
});
