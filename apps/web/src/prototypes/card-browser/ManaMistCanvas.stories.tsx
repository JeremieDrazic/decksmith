import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useTranslation } from 'react-i18next';

import { Badge, Heading, Text } from '@decksmith/web-ui';

import '../../i18n';
import { ManaMistCanvas } from './ManaMistCanvas';
import type { SmokeStyle } from './card-browser.types';
import { prototypeCards } from './prototype-cards';

function ShaderSurface({
  colors,
  smokeStyle,
  showCard,
}: {
  colors: readonly string[];
  smokeStyle: SmokeStyle;
  showCard: boolean;
}) {
  const { t } = useTranslation('common');
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const card = prototypeCards.at(0);
  return (
    <div className="relative isolate w-full max-w-80 rounded-surface border border-border-subtle bg-bg">
      <div ref={setTarget} className="min-h-120 px-6 py-7">
        {showCard && card ? (
          <>
            <img
              src={card.imageUrl ?? ''}
              alt={card.name}
              width={488}
              height={680}
              className="mx-auto w-full max-w-52 rounded-surface shadow-card-rest"
            />
            <Text as="p" size="sm" weight="medium" className="mt-6">
              {card.name}
            </Text>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge size="sm">{t('cardBrowser.originalCount', { count: card.owned })}</Badge>
              <Badge size="sm" tone="accent">
                2 proxies
              </Badge>
              <Badge size="sm">{t('cardBrowser.deckCount', { count: card.decks.length })}</Badge>
            </div>
          </>
        ) : null}
      </div>
      <ManaMistCanvas target={target} colors={colors} smokeStyle={smokeStyle} />
    </div>
  );
}

function Comparison({ showCard }: { showCard: boolean }) {
  const { t } = useTranslation('common');
  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 p-6 md:grid-cols-3">
      {(['incense', 'mist', 'arcane'] as const).map((style) => (
        <section key={style}>
          <Heading as="h2" size="xl" className="mb-4">
            {t(`cardBrowser.smokeStyles.${style}`)}
          </Heading>
          <ShaderSurface colors={['G']} smokeStyle={style} showCard={showCard} />
        </section>
      ))}
    </div>
  );
}

type Args = React.ComponentProps<typeof ManaMistCanvas> & { showCard: boolean };
const meta = {
  title: 'Components/App/Mana mist canvas',
  component: ManaMistCanvas,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Compare three volumetric atmosphere examples with the same card and mana colour. Toggle showCard in Controls to see the smoke on its own. These dedicated previews stay active; normal screens animate only one hovered/focused result. No style is approved yet.',
      },
    },
  },
  args: { target: null, colors: ['G'], smokeStyle: 'incense', showCard: true },
  argTypes: {
    target: { control: false },
    colors: { control: 'check', options: ['W', 'U', 'B', 'R', 'G'] },
    smokeStyle: { control: 'inline-radio', options: ['incense', 'mist', 'arcane'] },
  },
  render: ({ colors, smokeStyle, showCard }) => (
    <ShaderSurface colors={colors} smokeStyle={smokeStyle ?? 'incense'} showCard={showCard} />
  ),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {};
export const FineIncense: Story = {};
export const DiffuseMist: Story = { args: { smokeStyle: 'mist' } };
export const ArcaneSmoke: Story = { args: { smokeStyle: 'arcane' } };
export const CompareStyles: Story = {
  parameters: { layout: 'fullscreen' },
  render: ({ showCard }) => <Comparison showCard={showCard} />,
};
export const SmokeOnly: Story = { ...CompareStyles, args: { showCard: false } };
export const Blue: Story = { args: { colors: ['U'] } };
export const TwoColours: Story = { args: { colors: ['G', 'U'] } };
