import { createFileRoute } from '@tanstack/react-router';
import { FoilLab } from '../../components/foil-lab/FoilLab';
import { makePageHead } from '../../lib/head/make-page-head';

export const Route = createFileRoute('/lab/foil')({
  head: () => makePageHead('Card material lab'),
  component: FoilLab,
});
