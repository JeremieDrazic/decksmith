import { useReducer, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CardPrint } from '@decksmith/schema/card/card-print';
import type { CardViewerPreferences } from '@decksmith/schema/user/preferences';
import {
  Button,
  FieldLegend,
  FieldSet,
  getCardFinishes,
  Radio,
  RadioGroup,
  Text,
} from '@decksmith/web-ui';
import { FOIL_LAB } from '../foil-lab/foil-lab-config';
import { foilReducer } from '../foil-lab/foil-reducer';
import { FoilViewport } from '../foil-lab/FoilViewport';

type Props = {
  print: Pick<CardPrint, 'id' | 'finishes' | 'promoTypes' | 'imageUris'>;
  name: string;
  preferences: CardViewerPreferences;
};

/** A print-bound viewer: only real finishes, static first, and no engine import until activated. */
export function CardViewer({ print, name, preferences }: Props) {
  const { t } = useTranslation('common');
  const options = getCardFinishes(print);
  const [selected, setSelected] = useState<string>();
  const option = options.find((item) => item.finish === selected) ?? options[0];
  const [activation, setActivation] = useState<'auto' | 'on' | 'off'>('auto');
  const [back, setBack] = useState(false);
  const [state, dispatch] = useReducer(foilReducer, FOIL_LAB.defaults);
  const face = back && print.imageUris?.back ? print.imageUris.back : print.imageUris?.front;
  const material = option?.material;
  const interactive =
    material && (activation === 'on' || (activation === 'auto' && preferences.automatic));
  return (
    <div className="space-y-4">
      {face ? (
        interactive ? (
          <FoilViewport
            key={`${print.id}-${back}`}
            state={{
              ...state,
              finish: material,
              mask: 'surface',
              showMask: false,
              comparing: false,
            }}
            dispatch={dispatch}
            finishLabel={option?.material ? t(`viewer.material.${option.material}`) : option?.label}
            interaction={preferences.interaction}
            reference={{ name, image: face.large, fallbackImage: face.normal }}
          />
        ) : (
          <div className="flex h-[32rem] justify-center bg-surface-raised/40 p-8 sm:h-[39rem]">
            <img src={face.normal} alt={name} className="max-h-full max-w-full object-contain" />
          </div>
        )
      ) : (
        <Text as="p" tone="muted">
          {t('viewer.noImage')}
        </Text>
      )}
      {options.length > 0 ? (
        <FieldSet>
          <FieldLegend>{t('viewer.finish')}</FieldLegend>
          <RadioGroup
            aria-label={t('viewer.finish')}
            value={option?.finish}
            onValueChange={setSelected}
            className="flex flex-row flex-wrap gap-4"
          >
            {options.map((item) => (
              <Radio key={item.finish} value={item.finish}>
                {item.material ? t(`viewer.material.${item.material}`) : item.label}
              </Radio>
            ))}
          </RadioGroup>
        </FieldSet>
      ) : (
        <Text as="p" tone="muted">
          {t('viewer.noFinish')}
        </Text>
      )}
      {option && !material ? (
        <Text as="p" size="sm" tone="muted" role="status">
          {t('viewer.unsupported')}
        </Text>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {face && material ? (
          <Button variant="secondary" onClick={() => setActivation(interactive ? 'off' : 'on')}>
            {t(interactive ? 'viewer.static' : 'viewer.activate')}
          </Button>
        ) : null}
        {print.imageUris?.back ? (
          <Button variant="ghost" onClick={() => setBack(!back)}>
            {t('viewer.flip')}
          </Button>
        ) : null}
      </div>
      {interactive ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('viewer.reset')}>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => dispatch({ type: 'adjust', key: 'yaw', value: state.yaw - 10 })}
          >
            {t('viewer.left')}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => dispatch({ type: 'adjust', key: 'yaw', value: state.yaw + 10 })}
          >
            {t('viewer.right')}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => dispatch({ type: 'adjust', key: 'pitch', value: state.pitch - 10 })}
          >
            {t('viewer.up')}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => dispatch({ type: 'adjust', key: 'pitch', value: state.pitch + 10 })}
          >
            {t('viewer.down')}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'reset' })}>
            {t('viewer.reset')}
          </Button>
        </div>
      ) : null}
      <Text as="p" size="xs" tone="muted">
        {t('viewer.simulation')}
      </Text>
    </div>
  );
}
