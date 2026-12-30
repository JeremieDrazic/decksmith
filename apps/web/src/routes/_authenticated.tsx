import { createFileRoute, redirect, useLoaderData, useRouteContext } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';

import { AppShell } from '../components/shell/AppShell';
import {
  FOLDED_COOKIE,
  parseFoldedFromCookieString,
  parseWideFromCookieString,
  TRUE_COOKIE_VALUE,
  WIDE_COOKIE,
} from '../components/shell/shell-cookie';
import { $getMe } from '../lib/auth/get-me';
import { getCachedMe } from '../lib/auth/get-cached-me/get-cached-me';

// Reads the shell preferences server-side to seed the first paint with the right
// frame. Mirrors the root loader's theme/language pattern.
const $getServerWide = createServerFn({ method: 'GET' }).handler(async () => {
  const { getCookie } = await import('@tanstack/react-start/server');
  return getCookie(WIDE_COOKIE) === TRUE_COOKIE_VALUE;
});

const $getServerFolded = createServerFn({ method: 'GET' }).handler(async () => {
  const { getCookie } = await import('@tanstack/react-start/server');
  return getCookie(FOLDED_COOKIE) === TRUE_COOKIE_VALUE;
});

function getClientWide(): boolean {
  return parseWideFromCookieString(document.cookie);
}

function getClientFolded(): boolean {
  return parseFoldedFromCookieString(document.cookie);
}

function AuthenticatedLayout() {
  const { wide, folded } = useLoaderData({ from: '/_authenticated' });
  const { user } = useRouteContext({ from: '/_authenticated' });
  return <AppShell initialWide={wide} initialFolded={folded} user={user} />;
}

export const Route = createFileRoute('/_authenticated')({
  // Every filter change on a child route is a navigation that re-runs this guard: the user is
  // checked with the server at most once a minute, so the URL (and the chips it drives) commits at
  // once instead of after a round trip.
  beforeLoad: async ({ context, location }) => {
    const user = await getCachedMe(context.queryClient, () => $getMe());
    if (!user) throw redirect({ to: '/login', search: { redirectTo: location.pathname } });
    return { user };
  },
  loader: async () => {
    const onServer = globalThis.window === undefined;
    const wide = onServer ? await $getServerWide() : getClientWide();
    const folded = onServer ? await $getServerFolded() : getClientFolded();
    return { wide, folded };
  },
  component: AuthenticatedLayout,
});
