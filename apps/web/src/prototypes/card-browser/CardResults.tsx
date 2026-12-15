import type { CardResultsProps } from './card-browser.types';
import { useCardResultsModel } from './use-card-results-model/use-card-results-model';
import { MobileCardResults } from './MobileCardResults';
import { TableCardResults } from './TableCardResults';
import { ListCardResults } from './ListCardResults';
import { GalleryCardResults } from './GalleryCardResults';
import './card-results-loading.css';
/** Chooses the shared mobile layout or the selected desktop representation. */
export function CardResults(props: CardResultsProps) {
  const model = useCardResultsModel(props);
  if (!model.wide) return <MobileCardResults model={model} />;
  if (model.view === 'table') return <TableCardResults model={model} />;
  if (model.view === 'list') return <ListCardResults model={model} />;
  return <GalleryCardResults model={model} />;
}
