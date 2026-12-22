import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { CardViewerPreferences } from '@decksmith/schema/user/preferences';
import {
  Checkbox,
  Field,
  FieldDescription,
  FieldContent,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Radio,
  RadioGroup,
  Text,
} from '@decksmith/web-ui';

/** Account controls; persistence and loading/error states belong to the settings route. */
export function ViewerPreferences({
  value,
  onChange,
  disabled = false,
}: {
  value: CardViewerPreferences;
  onChange: (value: Partial<CardViewerPreferences>) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation('common');
  const movementHelp = useId();
  return (
    <div className="space-y-6">
      <Field orientation="horizontal">
        <Checkbox
          checked={value.automatic}
          disabled={disabled}
          onCheckedChange={(automatic) => onChange({ automatic })}
        />
        <FieldContent>
          <FieldLabel variant="body">{t('viewerSettings.automatic')}</FieldLabel>
          <FieldDescription>{t('viewerSettings.automaticHelp')}</FieldDescription>
        </FieldContent>
      </Field>
      <FieldSet>
        <FieldLegend>{t('viewerSettings.movement')}</FieldLegend>
        <RadioGroup
          aria-describedby={movementHelp}
          value={value.interaction}
          disabled={disabled}
          onValueChange={(interaction) => onChange({ interaction })}
        >
          <Radio value="drag">{t('viewerSettings.drag')}</Radio>
          <Radio value="hover">{t('viewerSettings.hover')}</Radio>
        </RadioGroup>
        <Text as="p" size="sm" tone="muted" id={movementHelp}>
          {t('viewerSettings.help')}
        </Text>
      </FieldSet>
    </div>
  );
}
