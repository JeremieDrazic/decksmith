import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ComponentProps } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@decksmith/web-ui';
import { CardViewer } from './CardViewer';

/** Reusable opt-in inspection for collection/deck contexts; closing unmounts the renderer. */
export function CardInspection(props: ComponentProps<typeof CardViewer>) {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation('common');
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="secondary" />}>{t('viewer.inspect')}</DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogTitle>{props.name}</DialogTitle>
        <DialogDescription>{t('viewer.simulation')}</DialogDescription>
        {open ? (
          <CardViewer {...props} preferences={{ ...props.preferences, automatic: true }} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
