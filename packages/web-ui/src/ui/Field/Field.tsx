import { Field as BaseField } from '@base-ui/react/field';
import { useContext, useMemo } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../../lib/cn';
import { Separator } from '../Separator/Separator';

/**
 * Private: true when a `FieldError` is rendered inside a `Field`, so it wires
 * itself to the control (via Base UI's field context) instead of rendering as a
 * standalone alert. A `FieldError` used on its own — a form-level request error —
 * has no control to describe, so it stays a plain live region.
 */
const InField = React.createContext(false);

// ─── FieldGroup ───────────────────────────────────────────────────────────────

export type FieldGroupProps = React.ComponentProps<'div'>;

/**
 * Vertical stack of Fields with consistent spacing. Use as the form body.
 *
 * @example
 * <FieldGroup>
 *   <Field>…</Field>
 *   <Field>…</Field>
 * </FieldGroup>
 */
export function FieldGroup({ className, ...props }: FieldGroupProps) {
  return (
    <div
      data-slot="field-group"
      className={cn('flex w-full flex-col gap-5', className)}
      {...props}
    />
  );
}

// ─── Field ────────────────────────────────────────────────────────────────────

const fieldVariants = cva(['group/field flex gap-2', 'data-[invalid=true]:text-error-text'], {
  variants: {
    orientation: {
      vertical: 'flex-col *:not-[.sr-only]:w-full',
      horizontal:
        'flex-row items-center *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:items-start',
    },
    inline: {
      // A form field fills its column. An inline one sits among other controls (a header, a
      // toolbar) and takes its content's width: `w-full` in a shrink-to-fit row would claim the
      // whole row and squeeze its neighbours below their content.
      false: 'w-full',
      true: 'w-auto shrink-0',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
    inline: false,
  },
});

export type FieldProps = React.ComponentProps<'div'> &
  VariantProps<typeof fieldVariants> & {
    /** Marks the field as invalid — cascades error color to label and activates FieldError. */
    invalid?: boolean;
    /** Marks the field as disabled — cascades opacity to label and description. */
    disabled?: boolean;
    /**
     * Sits among other controls (a header, a toolbar) instead of in a form column: as wide as its
     * content, never shrunk, instead of filling its container.
     * @default false
     */
    inline?: boolean;
  };

/**
 * A labeled form field container, built on Base UI's `Field` primitive: it
 * associates the `FieldLabel` with the control and wires the control's
 * `aria-describedby` to the `FieldDescription` and `FieldError` automatically — no
 * `htmlFor` / `aria-describedby` wiring at the call site. Validation stays with the
 * form library: pass `invalid` (e.g. from TanStack Form) to cascade error styling,
 * and set `aria-invalid` on the control yourself. `invalid` / `disabled` cascade to
 * the label, description and error via data attributes and CSS group selectors.
 *
 * @example
 * <Field invalid={hasError}>
 *   <FieldLabel>Email</FieldLabel>
 *   <Input id="email" type="email" aria-invalid={hasError} />
 *   <FieldError errors={errors} />
 * </Field>
 */
export function Field({
  className,
  orientation = 'vertical',
  inline = false,
  invalid,
  disabled,
  ...props
}: FieldProps) {
  return (
    <InField.Provider value={true}>
      <BaseField.Root
        role="group"
        data-slot="field"
        data-orientation={orientation}
        data-invalid={invalid ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        className={cn(fieldVariants({ orientation, inline }), className)}
        {...props}
      />
    </InField.Provider>
  );
}

// ─── FieldLabel ───────────────────────────────────────────────────────────────

export type FieldLabelProps = React.ComponentProps<'label'> & {
  /**
   * "label" (default) — mono eyebrow style for Input/Textarea/Select labels.
   * "body" — normal text for inline Checkbox/Toggle labels.
   * @default "label"
   */
  variant?: 'label' | 'body';
  /**
   * "muted" — the quieter text colour, for a `body` label that sits beside its control as a
   * secondary line (the theme switch in the account menu). The `label` variant is already muted.
   * @default "default"
   */
  tone?: 'default' | 'muted';
};

/**
 * Accessible label for the field control. Inside a `Field` it associates itself
 * with the control automatically — no `htmlFor` needed.
 *
 * @example
 * <FieldLabel>Deck name</FieldLabel>
 * <FieldLabel variant="body">Accept terms</FieldLabel>
 */
export function FieldLabel({
  className,
  variant = 'label',
  tone = 'default',
  ...props
}: FieldLabelProps) {
  return (
    <BaseField.Label
      data-slot="field-label"
      data-variant={variant}
      className={cn(
        'flex w-fit items-center gap-2',
        variant === 'label'
          ? 'font-mono text-xs leading-xs tracking-wide uppercase font-semibold text-text-muted'
          : 'text-sm text-text font-normal leading-none',
        tone === 'muted' && 'text-text-muted',
        'group-data-[disabled=true]/field:opacity-disabled',
        'group-data-[invalid=true]/field:text-error-text',
        className
      )}
      {...props}
    />
  );
}

// ─── FieldDescription ─────────────────────────────────────────────────────────

export type FieldDescriptionProps = React.ComponentProps<'p'>;

/**
 * Secondary help text displayed below the control. Inside a `Field` the control's
 * `aria-describedby` is wired to it automatically. Stays muted even in invalid
 * state — the FieldError conveys the problem.
 *
 * @example
 * <FieldDescription>Use a strong password with at least 8 characters.</FieldDescription>
 */
export function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  return (
    <BaseField.Description
      data-slot="field-description"
      className={cn(
        'text-sm text-text-muted leading-snug',
        'group-data-[disabled=true]/field:opacity-disabled',
        className
      )}
      {...props}
    />
  );
}

// ─── FieldError ───────────────────────────────────────────────────────────────

export type FieldErrorProps = React.ComponentProps<'div'> & {
  /**
   * Error strings from TanStack Form (`field.state.meta.errors`).
   * Deduplicates by message and renders a list when there are multiple.
   * Ignored when `children` is provided.
   */
  errors?: (string | undefined)[];
};

/**
 * Error message for the field. Renders nothing when there is no content.
 * Accepts either static `children` or `errors` from TanStack Form.
 *
 * Inside a `Field` it renders Base UI's `Field.Error`, so the control's
 * `aria-describedby` points at it whenever it is shown (the form library owns
 * visibility via `match`). On its own — a form-level request error — it is a plain
 * live region with no control to describe.
 *
 * @example
 * <FieldError>{field.state.meta.errors[0]}</FieldError>
 *
 * @example
 * <FieldError errors={field.state.meta.errors} />
 */
export function FieldError({ className, children, errors, ...props }: FieldErrorProps) {
  const inField = useContext(InField);
  const content = useMemo(() => {
    if (children) return children;
    if (!errors?.length) return null;

    const unique = [...new Set(errors.filter(Boolean))] as string[];
    if (unique.length === 0) return null;

    return unique.length === 1 ? (
      unique[0]
    ) : (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {unique.map((msg) => (
          <li key={msg}>{msg}</li>
        ))}
      </ul>
    );
  }, [children, errors]);

  if (!content) return null;

  const classes = cn('text-sm font-normal text-error-text', className);

  return inField ? (
    <BaseField.Error match role="alert" data-slot="field-error" className={classes} {...props}>
      {content}
    </BaseField.Error>
  ) : (
    <div role="alert" data-slot="field-error" className={classes} {...props}>
      {content}
    </div>
  );
}

// ─── FieldSet ─────────────────────────────────────────────────────────────────

export type FieldSetProps = React.ComponentProps<'fieldset'>;

/**
 * Semantic wrapper for a group of related controls (checkboxes, radios).
 * Always pair with FieldLegend — it is the accessible name for the group.
 *
 * @example
 * <FieldSet>
 *   <FieldLegend>Notification preferences</FieldLegend>
 *   <Checkbox>Email</Checkbox>
 *   <Checkbox>SMS</Checkbox>
 * </FieldSet>
 */
export function FieldSet({ className, ...props }: FieldSetProps) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn('flex flex-col gap-3 border-0 p-0 m-0 min-w-0', className)}
      {...props}
    />
  );
}

// ─── FieldLegend ──────────────────────────────────────────────────────────────

export type FieldLegendProps = React.ComponentProps<'legend'> & {
  /**
   * "label" matches FieldLabel eyebrow style (mono uppercase).
   * "legend" is slightly larger — for section-level groupings.
   * @default "label"
   */
  variant?: 'label' | 'legend';
};

/**
 * Accessible name for a FieldSet. Must be a direct child of FieldSet.
 *
 * @example
 * <FieldLegend>Notification preferences</FieldLegend>
 * <FieldLegend variant="legend">Account settings</FieldLegend>
 */
export function FieldLegend({ className, variant = 'label', ...props }: FieldLegendProps) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        'mb-1',
        variant === 'label'
          ? 'font-mono text-xs leading-xs tracking-wide uppercase font-semibold text-text-muted'
          : 'font-display font-medium text-sm text-text',
        className
      )}
      {...props}
    />
  );
}

// ─── FieldContent ─────────────────────────────────────────────────────────────

export type FieldContentProps = React.ComponentProps<'div'>;

/**
 * Wraps FieldDescription + FieldError in horizontal Field layouts,
 * placing helper text below the control when the label is inline.
 *
 * @example
 * <Field orientation="horizontal">
 *   <FieldLabel>Remember me</FieldLabel>
 *   <Switch />
 *   <FieldContent>
 *     <FieldDescription>Stay signed in on this device.</FieldDescription>
 *   </FieldContent>
 * </Field>
 */
export function FieldContent({ className, ...props }: FieldContentProps) {
  return (
    <div
      data-slot="field-content"
      className={cn('flex flex-col gap-0.5 leading-snug', className)}
      {...props}
    />
  );
}

// ─── FieldTitle ───────────────────────────────────────────────────────────────

export type FieldTitleProps = React.ComponentProps<'div'>;

/**
 * Label-styled div for contexts where <label> is not semantically appropriate
 * (e.g., labelling a colour picker, a custom control, or a fieldset companion).
 * For real form controls always use FieldLabel instead.
 *
 * @example
 * <FieldTitle>Colour identity</FieldTitle>
 * <ColorIdentityPicker />
 */
export function FieldTitle({ className, ...props }: FieldTitleProps) {
  return (
    <div
      data-slot="field-title"
      className={cn(
        'flex w-fit items-center gap-2',
        'font-mono text-xs leading-xs tracking-wide uppercase font-semibold text-text-muted',
        'group-data-[disabled=true]/field:opacity-disabled',
        className
      )}
      {...props}
    />
  );
}

// ─── FieldSeparator ───────────────────────────────────────────────────────────

export type FieldSeparatorProps = React.ComponentProps<'div'>;

/**
 * Horizontal rule between field sections. Accepts optional centred label text.
 *
 * @example
 * <FieldSeparator />
 * <FieldSeparator>or</FieldSeparator>
 */
export function FieldSeparator({ className, children, ...props }: FieldSeparatorProps) {
  if (!children) {
    return <Separator data-slot="field-separator" className={cn('my-1', className)} {...props} />;
  }

  return (
    <div
      data-slot="field-separator"
      className={cn('flex items-center gap-3 py-1', className)}
      {...props}
    >
      <Separator className="flex-1" />
      <span className="font-mono text-[10px] uppercase tracking-wide text-text-muted shrink-0">
        {children}
      </span>
      <Separator className="flex-1" />
    </div>
  );
}
