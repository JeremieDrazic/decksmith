import { Ban, Check, X, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Heading,
  Text,
  useMediaQuery,
  BREAKPOINTS,
} from '@decksmith/web-ui';
import type { LegalityStatus } from '@decksmith/schema/card/card';
import type { PrototypeCard } from './card-browser.types';

const PRIMARY_FORMATS = ['commander', 'modern', 'standard', 'pioneer', 'vintage', 'legacy'];
const FORMAT_NAMES: Record<string, string> = {
  standardbrawl: 'Standard Brawl',
  competitivebrawl: 'Competitive Brawl',
  paupercommander: 'Pauper Commander',
  duel: 'Duel Commander',
  oldschool: 'Old School',
  predh: 'PreDH',
  tlr: 'TLR',
  penny: 'Penny Dreadful',
};
const STATUS = {
  legal: { icon: Check, tone: 'text-success-text' },
  not_legal: { icon: X, tone: 'text-text-muted' },
  banned: { icon: Ban, tone: 'text-error-text' },
  restricted: { icon: TriangleAlert, tone: 'text-warning-text' },
} as const satisfies Record<LegalityStatus, { icon: typeof Check; tone: string }>;

/** Discloses additional formats after the primary legality statuses. */
export function CardLegalities({ legalities }: Pick<PrototypeCard, 'legalities'>) {
  const { t } = useTranslation('common');
  const [expanded, setExpanded] = useState(false);
  const desktop = useMediaQuery(BREAKPOINTS.md);
  const formats = Object.keys(legalities);
  const primary = PRIMARY_FORMATS.slice(0, desktop ? 6 : 3).filter((key) => legalities[key]);
  const others = formats.filter((key) => !primary.includes(key)).sort();
  function entries(keys: string[]) {
    return (
      <dl className="grid gap-x-6 @min-[26rem]/formats:grid-cols-2">
        {keys.map((key) => {
          const status = legalities[key];
          if (!status) return null;
          const { icon: Icon, tone } = STATUS[status];
          return (
            <div
              key={key}
              className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-b border-border-subtle py-2"
            >
              <dt className="text-sm">
                {FORMAT_NAMES[key] ?? key.charAt(0).toUpperCase() + key.slice(1)}
              </dt>
              <dd className={`inline-flex items-center gap-1 text-xs font-medium ${tone}`}>
                <Icon
                  aria-hidden="true"
                  className={status === 'not_legal' ? 'size-3.5 text-error-text' : 'size-3.5'}
                />
                {t(`cardBrowser.legalStatus.${status}`)}
              </dd>
            </div>
          );
        })}
      </dl>
    );
  }
  return (
    <section
      aria-labelledby="format-title"
      className="@container/formats mt-8 border-t border-border-subtle pt-6"
    >
      <Heading as="h2" size="xl" id="format-title" className="mb-2">
        {t('cardBrowser.legalities')}
      </Heading>
      {formats.length === 0 ? (
        <Text size="sm" tone="muted">
          {t('cardBrowser.unknownFormats')}
        </Text>
      ) : (
        entries(primary)
      )}
      {others.length > 0 ? (
        <Collapsible open={expanded} onOpenChange={setExpanded}>
          <CollapsibleTrigger className="mt-1 min-h-11 cursor-pointer justify-between px-3 text-accent-text md:min-h-8">
            {expanded
              ? t('cardBrowser.fewerFormats')
              : t('cardBrowser.allFormats', { count: formats.length })}
          </CollapsibleTrigger>
          <CollapsiblePanel className="px-0">{entries(others)}</CollapsiblePanel>
        </Collapsible>
      ) : null}
    </section>
  );
}
