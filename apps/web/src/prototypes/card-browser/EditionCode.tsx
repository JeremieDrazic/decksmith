import {
  useMediaQuery,
  BREAKPOINTS,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@decksmith/web-ui';
import { EditionIcon } from './EditionIcon';
import type { PrototypeCard } from './card-browser.types';
import { OPEN_STYLE } from './open-style';
/** Adds edition symbols and desktop full-name tooltips to compact printing metadata. */
export function EditionCode({ card, loading }: { card: PrototypeCard; loading: boolean }) {
  const wide = useMediaQuery(BREAKPOINTS.md);
  const code = card.setCode.toUpperCase();
  if (!wide || !card.setName)
    return (
      <Text data-result-placeholder="text" size="sm" tone="muted">
        <span className="inline-flex items-center gap-1">
          {loading ? (
            <span className="inline-block size-4 shrink-0" />
          ) : (
            <EditionIcon code={code} />
          )}
          {code}
        </span>
      </Text>
    );
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={`${code} · ${card.setName}`}
        className={`${OPEN_STYLE} inline-flex min-h-6 min-w-6 items-center cursor-help text-xs text-text-muted underline decoration-border underline-offset-4 hover:text-text`}
        data-result-placeholder="text"
      >
        <span className="inline-flex items-center gap-1">
          {loading ? (
            <span className="inline-block size-4 shrink-0" />
          ) : (
            <EditionIcon code={code} />
          )}
          {code}
        </span>
      </TooltipTrigger>
      <TooltipContent role="tooltip">{card.setName}</TooltipContent>
    </Tooltip>
  );
}
