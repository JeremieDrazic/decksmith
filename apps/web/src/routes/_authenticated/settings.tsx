import { createFileRoute, useRouteContext } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useUpdateUserPreferences, useUserPreferences } from '@decksmith/query';
import { Button, Heading, Text } from '@decksmith/web-ui';
import { ViewerPreferences } from '../../components/cards/ViewerPreferences';
import { makePageHead } from '../../lib/head/make-page-head';

function SettingsPage() {
  const { user } = useRouteContext({ from: '/_authenticated' });
  const preferences = useUserPreferences(user.id);
  const update = useUpdateUserPreferences(user.id);
  const { t } = useTranslation('common');
  return (
    <main className="mx-auto max-w-2xl space-y-7">
      <Heading as="h1" size="3xl">
        {t('viewerSettings.title')}
      </Heading>
      {preferences.isPending ? (
        <Text as="p" role="status">
          {t('viewerSettings.loading')}
        </Text>
      ) : null}
      {preferences.isError ? (
        <div>
          <Text as="p" role="alert" tone="error">
            {t('viewerSettings.loadError')}
          </Text>
          <Button onClick={() => void preferences.refetch()}>{t('viewerSettings.retry')}</Button>
        </div>
      ) : null}
      {preferences.data ? (
        <ViewerPreferences
          value={preferences.data.cardViewer}
          disabled={update.isPending}
          onChange={(cardViewer) => update.mutate({ cardViewer })}
        />
      ) : null}
      {update.isPending || update.isSuccess ? (
        <Text as="p" role="status" tone="muted">
          {t(update.isPending ? 'viewerSettings.saving' : 'viewerSettings.saved')}
        </Text>
      ) : null}
      {update.isError ? (
        <Text as="p" role="alert" tone="error">
          {t('viewerSettings.error')}
        </Text>
      ) : null}
    </main>
  );
}

export const Route = createFileRoute('/_authenticated/settings')({
  head: () => makePageHead('Card appearance'),
  component: SettingsPage,
});
