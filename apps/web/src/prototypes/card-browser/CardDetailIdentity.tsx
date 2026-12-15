import { Badge, Heading, ManaCost, RarityBadge, Text } from '@decksmith/web-ui';
import type { FolioBindings } from './use-folio-model/use-folio-model';
import { CardBackNavigation } from './CardBackNavigation';
/** Keeps the name, mana cost, card type and labeled rarity together. */
export function CardDetailIdentity({ model }: { model: FolioBindings }) {
  const { t, card, heading, placeholder, wide } = model;
  return (
    <div>
      {wide ? <CardBackNavigation model={model} /> : null}
      <div
        {...placeholder}
        ref={heading}
        tabIndex={-1}
        className="flex min-w-0 items-center justify-between gap-3 rounded-interactive outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
      >
        <Heading
          as="h1"
          size={wide ? '4xl' : '2xl'}
          title={card.name}
          className="min-w-0 flex-1 truncate lg:overflow-visible lg:whitespace-normal"
        >
          {card.name}
        </Heading>
        <ManaCost cost={card.manaCost ?? ''} size={wide ? 'lg' : 'md'} className="shrink-0" />
      </div>
      <div {...placeholder} className="mt-2 flex flex-wrap items-center gap-2 lg:mt-5 lg:gap-3">
        <Text tone="muted">{card.typeLine}</Text>
        <Badge size="sm">
          <RarityBadge rarity={card.rarity} size="sm" className="size-2" aria-hidden="true" />
          {t(`cardBrowser.rarities.${card.rarity}`)}
        </Badge>
      </div>
    </div>
  );
}
