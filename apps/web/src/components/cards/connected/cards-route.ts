import { getRouteApi } from '@tanstack/react-router';

/**
 * The `/cards` route, as the components that read or write its URL reach it: the route's own
 * page, and the connected components below it. One constant, so the route id is written once.
 */
export const cardsRoute = getRouteApi('/_authenticated/cards/');
