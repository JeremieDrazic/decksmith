import { useReducer } from 'react';
import { Heading, Logo, Radio, RadioGroup, Text, TextLink } from '@decksmith/web-ui';
import { ThemeControl } from '../ThemeControl';
import { FOIL_LAB } from './foil-lab-config';
import { foilReducer } from './foil-reducer';
import { FoilControls } from './FoilControls';
import { FoilViewport } from './FoilViewport';
import type { FoilState } from './foil-lab.types';

/** Standalone material exploration; presets deliberately remain separate from print availability. */
export function FoilLab({
  initialState = FOIL_LAB.defaults,
  staticOnly = false,
}: {
  initialState?: FoilState;
  staticOnly?: boolean;
}) {
  const [state, dispatch] = useReducer(foilReducer, initialState);
  const sample = FOIL_LAB.samples[state.sample];
  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 border-b border-border-subtle px-5 py-5 sm:px-8">
        <Logo size="sm" />
        <div className="shrink-0">
          <ThemeControl />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-xl space-y-3">
            <Heading as="h1" size="4xl">
              Card material lab
            </Heading>
            <Text as="p" tone="muted">
              Turn a card into the light. Explore how the same illustration feels in different foil
              finishes.
            </Text>
          </div>
          <Text size="sm" tone="muted">
            Visual study · five materials
          </Text>
        </div>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
          <section aria-label="Reference card" className="min-w-0 space-y-5">
            <FoilViewport
              key={state.sample}
              state={state}
              dispatch={dispatch}
              staticOnly={staticOnly}
            />
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="space-y-1">
                <Heading as="h2" size="xl">
                  {sample.name}
                </Heading>
                <Text as="p" size="sm" tone="muted">
                  {sample.edition}
                </Text>
                <Text as="p" size="xs" tone="muted">
                  Illustration: {sample.artist}. Card imagery © Wizards of the Coast, via{' '}
                  <TextLink href={sample.source} target="_blank" rel="noreferrer">
                    Scryfall
                  </TextLink>
                  .
                </Text>
              </div>
              <RadioGroup
                aria-label="Reference image"
                value={state.sample}
                onValueChange={(value) => dispatch({ type: 'sample', value })}
                className="flex flex-row flex-wrap gap-4"
              >
                {Object.entries(FOIL_LAB.samples).map(([key, reference]) => (
                  <Radio key={key} value={key}>
                    {reference.name}
                  </Radio>
                ))}
              </RadioGroup>
            </div>
            <Text as="p" size="sm" tone="muted" className="max-w-2xl">
              These are simulated materials. Selecting a finish does not mean this printing exists
              in that finish. The generic frame and artwork masks are approximate, especially on
              borderless cards.
            </Text>
          </section>
          <section
            aria-label="Material controls"
            className="border-t border-border-subtle pt-6 lg:border-t-0 lg:pt-0"
          >
            <FoilControls state={state} dispatch={dispatch} />
          </section>
        </div>
      </main>
    </div>
  );
}
