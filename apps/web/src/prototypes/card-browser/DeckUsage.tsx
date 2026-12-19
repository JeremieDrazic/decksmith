import { Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  useMediaQuery,
  BREAKPOINTS,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverTitle,
  Text,
} from '@decksmith/web-ui';
import type { PrototypeCard } from './card-browser.types';
import { OPEN_STYLE } from './open-style';
/** Opens the complete deck usage list from a dedicated labeled action. */
export function DeckUsage({
  card,
  compact = false,
  prominent = false,
}: {
  card: PrototypeCard;
  compact?: boolean;
  prominent?: boolean;
}) {
  const { t } = useTranslation('common');
  const wide = useMediaQuery(BREAKPOINTS.md);
  const Root = wide ? Popover : Drawer;
  const Trigger = wide ? PopoverTrigger : DrawerTrigger;
  const Content = wide ? PopoverContent : DrawerContent;
  const Title = wide ? PopoverTitle : DrawerTitle;
  if (card.decks.length === 0) return null;
  return (
    <Root {...(wide ? {} : { side: 'bottom' as const })}>
      <Trigger
        aria-label={
          prominent
            ? t('cardBrowser.viewDecks', { count: card.decks.length })
            : t('cardBrowser.deckUsage', { count: card.decks.length })
        }
        render={
          prominent ? (
            <Button
              data-result-placeholder="deck-action"
              size="md"
              variant="secondary"
              startIcon={<Layers />}
              className="min-h-11 px-2"
            />
          ) : (
            <button
              type="button"
              className={`${OPEN_STYLE} flex min-h-11 items-center md:min-h-8 text-text-muted hover:text-accent-text`}
            />
          )
        }
      >
        {prominent ? (
          t('cardBrowser.viewDecks', { count: card.decks.length })
        ) : (
          <Badge data-result-placeholder="badge" size="sm">
            <Layers aria-hidden="true" />
            <span>
              {compact
                ? card.decks.length
                : t('cardBrowser.deckCount', { count: card.decks.length })}
            </span>
          </Badge>
        )}
      </Trigger>
      <Content
        {...(wide
          ? { align: 'start' as const, className: 'max-w-[calc(100vw-2rem)]' }
          : { closeLabel: t('actions.close') })}
      >
        <Title>
          {t('cardBrowser.deckList', {
            name: card.name,
            decks: t('cardBrowser.deckCount', { count: card.decks.length }),
          })}
        </Title>
        <Text as="p" size="xs" tone="muted">
          {t('cardBrowser.deckDemand')}
        </Text>
        <ul className="mt-3 space-y-3">
          {card.decks.map((deck) => (
            <li key={deck.id} className="flex items-start justify-between gap-3">
              <Text size="sm">{deck.name}</Text>
              <Text size="xs" tone="muted" mono>
                ×{deck.quantity}
              </Text>
            </li>
          ))}
        </ul>
      </Content>
    </Root>
  );
}
