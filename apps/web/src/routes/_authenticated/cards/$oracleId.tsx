import { createFileRoute, Link, useParams, useRouteContext } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCardDetail, useUserPreferences } from '@decksmith/query';
import {
  Button,
  Field,
  FieldLabel,
  Heading,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
} from '@decksmith/web-ui';
import { DEFAULT_CARD_VIEWER } from '@decksmith/schema/user/card-viewer-default';
import { CardViewer } from '../../../components/cards/CardViewer';
import { makePageHead } from '../../../lib/head/make-page-head';

function CardDetailPage() {
  const { oracleId } = useParams({ from: '/_authenticated/cards/$oracleId' });
  const { user } = useRouteContext({ from: '/_authenticated' });
  const card = useCardDetail(oracleId);
  const preferences = useUserPreferences(user.id);
  const { t } = useTranslation('common');
  const [selected, setSelected] = useState('');
  const print = card.data?.prints.find((item) => item.id === selected) ?? card.data?.prints[0];
  if (card.isPending)
    return (
      <Text as="p" role="status">
        {t('cardDetail.loading')}
      </Text>
    );
  if (card.isError)
    return (
      <div className="space-y-4">
        <Text as="p" role="alert" tone="error">
          {t('cardDetail.error')}
        </Text>
        <Button onClick={() => void card.refetch()}>{t('viewerSettings.retry')}</Button>
      </div>
    );
  return (
    <main className="mx-auto max-w-6xl space-y-6">
      <Link to="/cards" search={{ page: 1 }}>
        {t('cardDetail.back')}
      </Link>
      <Heading as="h1" size="3xl">
        {card.data.name}
      </Heading>
      {print ? (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <CardViewer
            key={print.id}
            print={print}
            name={card.data.name}
            preferences={preferences.data?.cardViewer ?? DEFAULT_CARD_VIEWER}
          />
          <div className="space-y-5">
            <Field>
              <FieldLabel>{t('cardDetail.printing')}</FieldLabel>
              <Select
                value={print.id}
                onValueChange={(value) => setSelected(value ?? '')}
                items={card.data.prints.map((item) => ({
                  value: item.id,
                  label: `${item.setName ?? item.setCode} — ${item.collectorNumber} (${item.language})`,
                }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {card.data.prints.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.setName ?? item.setCode} — {item.collectorNumber} ({item.language})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Text as="p">{card.data.typeLine}</Text>
            <Text as="p" className="whitespace-pre-line">
              {card.data.oracleText}
            </Text>
            {card.data.faces.map((face) => (
              <div key={face.faceIndex} className="space-y-2">
                <Heading as="h2" size="xl">
                  {face.name}
                </Heading>
                <Text as="p" className="whitespace-pre-line">
                  {face.oracleText}
                </Text>
              </div>
            ))}
            <Link to="/settings">{t('cardDetail.settings')}</Link>
          </div>
        </div>
      ) : (
        <Text as="p">{t('cardDetail.empty')}</Text>
      )}
    </main>
  );
}

export const Route = createFileRoute('/_authenticated/cards/$oracleId')({
  head: () => makePageHead('Card details'),
  component: CardDetailPage,
});
