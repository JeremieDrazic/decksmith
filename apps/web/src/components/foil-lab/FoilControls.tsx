import { useId } from 'react';
import type { Dispatch } from 'react';
import {
  Button,
  Checkbox,
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Radio,
  RadioGroup,
  Text,
} from '@decksmith/web-ui';
import { FOIL_LAB } from './foil-lab-config';
import type { FoilAction, FoilNumericControl, FoilState } from './foil-lab.types';

type ControlProps = { state: FoilState; dispatch: Dispatch<FoilAction> };

function Range({ control, state, dispatch }: ControlProps & { control: FoilNumericControl }) {
  const id = useId();
  const range = FOIL_LAB.ranges[control];
  const disabled = control === 'strength' && (state.finish === 'nonfoil' || state.comparing);
  return (
    <div className="grid gap-2">
      <div className="flex justify-between gap-3">
        <label htmlFor={id}>
          <Text size="sm">{range.label}</Text>
        </label>
        <Text size="sm" tone="muted" mono>
          {Number(state[control].toFixed(2))}
          {range.unit}
        </Text>
      </div>
      <input
        id={id}
        type="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={state[control]}
        disabled={disabled}
        aria-valuetext={`${Number(state[control].toFixed(2))}${range.unit}`}
        onChange={(event) =>
          dispatch({ type: 'adjust', key: control, value: event.currentTarget.valueAsNumber })
        }
        className="h-6 w-full cursor-pointer accent-accent outline-none focus-visible:ring-2 focus-visible:ring-border-focus disabled:cursor-not-allowed disabled:opacity-disabled"
      />
    </div>
  );
}

/** Semantic, keyboard-operable controls for comparing a single card's simulated materials. */
export function FoilControls({ state, dispatch }: ControlProps) {
  return (
    <div className="flex flex-col gap-7">
      <FieldSet>
        <FieldLegend>Finish</FieldLegend>
        <RadioGroup
          value={state.finish}
          onValueChange={(value) => dispatch({ type: 'finish', value })}
          className="grid grid-cols-2 gap-4"
        >
          {Object.entries(FOIL_LAB.finishes).map(([key, finish]) => (
            <Radio key={key} value={key}>
              {finish.label}
            </Radio>
          ))}
        </RadioGroup>
        <Text as="p" size="sm" tone="muted">
          {FOIL_LAB.finishes[state.finish].description}
        </Text>
      </FieldSet>
      <Range control="strength" state={state} dispatch={dispatch} />
      <FieldSet>
        <FieldLegend>Reflective area</FieldLegend>
        <RadioGroup value={state.mask} onValueChange={(value) => dispatch({ type: 'mask', value })}>
          {Object.entries(FOIL_LAB.masks).map(([key, mask]) => (
            <Radio key={key} value={key}>
              {mask.label}
            </Radio>
          ))}
        </RadioGroup>
        <Field orientation="horizontal">
          <Checkbox
            checked={state.showMask}
            onCheckedChange={() => dispatch({ type: 'showMask' })}
          />
          <FieldLabel variant="body">Show reflective area</FieldLabel>
        </Field>
        <Text as="p" size="xs" tone="muted">
          Windows follow the reference image. Foil coverage is simulated: white reflects; dark areas
          do not.
        </Text>
      </FieldSet>
      <FieldSet>
        <FieldLegend>Light</FieldLegend>
        <Range control="light" state={state} dispatch={dispatch} />
        <Range control="elevation" state={state} dispatch={dispatch} />
      </FieldSet>
      <FieldSet>
        <FieldLegend>View</FieldLegend>
        <Range control="yaw" state={state} dispatch={dispatch} />
        <Range control="pitch" state={state} dispatch={dispatch} />
        <Range control="zoom" state={state} dispatch={dispatch} />
      </FieldSet>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={state.comparing ? 'primary' : 'secondary'}
          aria-pressed={state.comparing}
          onClick={() => dispatch({ type: 'compare' })}
        >
          Compare nonfoil
        </Button>
        <Button variant="ghost" onClick={() => dispatch({ type: 'reset' })}>
          Reset
        </Button>
      </div>
    </div>
  );
}
