import { useFolioModel } from './use-folio-model/use-folio-model';
import { CardDetailUnavailable } from './CardDetailUnavailable';
import { CardEditionsView } from './CardEditionsView';
import { CardDetailIllustration } from './CardDetailIllustration';
import { CardDetailInformation } from './CardDetailInformation';
import { CardDetailRulings } from './CardDetailRulings';
import { CardBackNavigation } from './CardBackNavigation';
import { CardLegalities } from './CardLegalities';
import './card-folio.css';
/** Keeps the reviewed folio order while choosing detail, edition and unavailable states. */
export function CardDetail(props: Parameters<typeof useFolioModel>[0]) {
  const model = useFolioModel(props);
  const { t, card, loading, wide } = model;
  if (model.unavailable) return <CardDetailUnavailable model={model} />;
  if (model.editionsOpen) return <CardEditionsView model={model} />;

  return (
    <section aria-label={card.name} aria-busy={loading || undefined}>
      {loading ? (
        <span role="status" className="sr-only">
          {t('cardBrowser.detailLoading')}
        </span>
      ) : null}
      <div>
        {wide ? null : (
          <div className="mb-3">
            <CardBackNavigation model={model} />
          </div>
        )}
        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
          <CardDetailIllustration model={model} />
          <CardDetailInformation model={model} />
        </div>
        <div {...model.placeholder}>
          <CardLegalities legalities={card.legalities} />
        </div>
        <CardDetailRulings model={model} />
      </div>
    </section>
  );
}
