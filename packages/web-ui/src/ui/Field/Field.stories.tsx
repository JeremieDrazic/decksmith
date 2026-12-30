import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { Input } from '../Input/Input';
import { Switch } from '../Switch/Switch';
import { Textarea } from '../Textarea/Textarea';
import { InputGroup, InputGroupAddon, InputGroupInput } from '../InputGroup/InputGroup';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from './Field';

const meta = {
  title: 'Components/UI/Field',
  component: Field,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Default ──────────────────────────────────────────────────────────────────

export const Default: Story = {
  render: () => (
    <Field className="w-80">
      <FieldLabel htmlFor="username">Username</FieldLabel>
      <Input id="username" placeholder="your-handle" />
    </Field>
  ),
};

// ─── MutedBodyLabel ───────────────────────────────────────────────────────────

/** A `body` label with `tone="muted"`: a quieter inline label beside its control. */
export const MutedBodyLabel: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Field orientation="horizontal">
        <FieldLabel variant="body">Default body label</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <FieldLabel variant="body" tone="muted">
          Muted body label
        </FieldLabel>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const color = (text: string) => getComputedStyle(canvas.getByText(text)).color;
    await expect(color('Muted body label')).not.toBe(color('Default body label'));
  },
};

// ─── Inline ───────────────────────────────────────────────────────────────────

/**
 * `inline`: a field among other controls in a row that sizes to its content (here a fixed-width
 * header). It takes its own width, so the button beside it keeps its full width too.
 */
export const Inline: Story = {
  render: () => (
    <div className="flex w-max items-center gap-3">
      <Field orientation="horizontal" inline>
        <FieldLabel variant="body" tone="muted" htmlFor="inline-switch">
          Dark mode
        </FieldLabel>
        <Switch id="inline-switch" />
      </Field>
      <Input aria-label="Neighbour control" className="w-40" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The neighbour (shrinkable, like any field control: min-w-0) keeps its own width. Without
    // `inline`, the field's w-full claims the whole row and squeezes it.
    const neighbour = canvas.getByRole('textbox', { name: 'Neighbour control' });
    await expect(neighbour.getBoundingClientRect().width).toBe(160);
    await expect(canvas.getByRole('switch', { name: 'Dark mode' })).toBeInTheDocument();
  },
};

// ─── WithDescription ──────────────────────────────────────────────────────────

export const WithDescription: Story = {
  render: () => (
    <Field className="w-80">
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input id="email" type="email" placeholder="you@example.com" />
      <FieldDescription>We'll use this to send your export confirmation.</FieldDescription>
    </Field>
  ),
};

// ─── WithError ────────────────────────────────────────────────────────────────

export const WithError: Story = {
  render: () => (
    <Field invalid className="w-80">
      <FieldLabel>Email</FieldLabel>
      <Input type="email" defaultValue="not-an-email" aria-invalid />
      <FieldError>Please enter a valid email address.</FieldError>
    </Field>
  ),
  // The wiring the Field now owns: the label associates with the control (no
  // `htmlFor`), and the control's `aria-describedby` points at the FieldError (no
  // `id` / `aria-describedby` at the call site). The caller only sets `aria-invalid`
  // — validation stays with the form library — and it survives, since Base UI runs
  // no validation of its own here.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Email');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Please enter a valid email address.');
  },
};

// ─── WithErrorArray ───────────────────────────────────────────────────────────

export const WithErrorArray: Story = {
  render: () => (
    <Field invalid className="w-80">
      <FieldLabel htmlFor="password-err">Password</FieldLabel>
      <Input id="password-err" type="password" defaultValue="abc" aria-invalid />
      <FieldError
        errors={[
          'Must be at least 8 characters',
          'Must contain at least one number',
          'Must contain at least one number', // duplicate — deduplicated automatically
        ]}
      />
    </Field>
  ),
};

// ─── Disabled ─────────────────────────────────────────────────────────────────

export const Disabled: Story = {
  // disabled state is exempt from WCAG 1.4.3 contrast requirements
  parameters: { a11y: { disable: true } },
  render: () => (
    <Field disabled className="w-80">
      <FieldLabel htmlFor="deck-name-disabled">Deck name</FieldLabel>
      <Input id="deck-name-disabled" defaultValue="Atraxa EDH" disabled />
      <FieldDescription>You cannot edit a locked deck.</FieldDescription>
    </Field>
  ),
};

// ─── WithTextarea ─────────────────────────────────────────────────────────────

export const WithTextarea: Story = {
  render: () => (
    <Field className="w-80">
      <FieldLabel htmlFor="strategy">Strategy notes</FieldLabel>
      <Textarea id="strategy" placeholder="Describe your deck's win condition…" rows={3} />
      <FieldDescription>Optional — helps you remember the gameplan.</FieldDescription>
    </Field>
  ),
};

// ─── WithInputGroup ───────────────────────────────────────────────────────────

export const WithInputGroup: Story = {
  render: () => (
    <Field invalid className="w-80">
      <FieldLabel>Website</FieldLabel>
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput aria-invalid defaultValue="not a url" />
      </InputGroup>
      <FieldError>Please enter a valid URL.</FieldError>
    </Field>
  ),
};

// ─── FieldSeparator ───────────────────────────────────────────────────────────

export const Separator: Story = {
  render: () => (
    <FieldGroup className="w-80">
      <Field>
        <FieldLabel htmlFor="sep-email">Email</FieldLabel>
        <Input id="sep-email" type="email" placeholder="you@example.com" />
      </Field>
      <FieldSeparator>or</FieldSeparator>
      <Field>
        <FieldLabel htmlFor="sep-username">Username</FieldLabel>
        <Input id="sep-username" placeholder="your-handle" />
      </Field>
      <FieldSeparator />
      <Field>
        <FieldLabel htmlFor="sep-other">Alternative</FieldLabel>
        <Input id="sep-other" placeholder="…" />
      </Field>
    </FieldGroup>
  ),
};

// ─── FieldSet + FieldLegend ───────────────────────────────────────────────────

export const WithFieldSet: Story = {
  render: () => (
    <FieldGroup className="w-80">
      <FieldSet>
        <FieldLegend>Notification channels</FieldLegend>
        <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
          <input type="checkbox" className="accent-accent" defaultChecked />
          Email
        </label>
        <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
          <input type="checkbox" className="accent-accent" />
          Push notifications
        </label>
        <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
          <input type="checkbox" className="accent-accent" />
          SMS
        </label>
      </FieldSet>
      <FieldSet>
        <FieldLegend variant="legend">Account section</FieldLegend>
        <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
          <input type="radio" name="visibility" className="accent-accent" defaultChecked />
          Public profile
        </label>
        <label className="flex items-center gap-2 text-sm text-text cursor-pointer">
          <input type="radio" name="visibility" className="accent-accent" />
          Private profile
        </label>
      </FieldSet>
    </FieldGroup>
  ),
};

// ─── FieldTitle ───────────────────────────────────────────────────────────────

export const WithFieldTitle: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <div className="flex flex-col gap-2">
        <FieldTitle>Colour identity</FieldTitle>
        <div className="flex gap-2">
          {['W', 'U', 'B', 'R', 'G'].map((color) => (
            <button
              key={color}
              type="button"
              className="size-8 rounded-full border border-border bg-surface-raised text-xs font-mono text-text-muted hover:border-accent-border transition-colors"
            >
              {color}
            </button>
          ))}
        </div>
      </div>
    </div>
  ),
};

// ─── HorizontalWithContent ────────────────────────────────────────────────────

export const HorizontalWithContent: Story = {
  render: () => (
    <FieldGroup className="w-80">
      <Field orientation="horizontal">
        <FieldLabel htmlFor="marketing">Marketing emails</FieldLabel>
        <input
          id="marketing"
          type="checkbox"
          className="accent-accent size-4 shrink-0"
          aria-describedby="marketing-desc"
        />
        <FieldContent>
          <FieldDescription id="marketing-desc">
            Receive news about new features and product updates.
          </FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <FieldLabel htmlFor="analytics">Usage analytics</FieldLabel>
        <input
          id="analytics"
          type="checkbox"
          className="accent-accent size-4 shrink-0"
          defaultChecked
          aria-describedby="analytics-desc"
        />
        <FieldContent>
          <FieldDescription id="analytics-desc">
            Help us improve Decksmith by sharing anonymous usage data.
          </FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  ),
};

// ─── FieldGroup ───────────────────────────────────────────────────────────────

export const Group: Story = {
  render: () => (
    <FieldGroup className="w-80">
      <Field>
        <FieldLabel htmlFor="first-name">First name</FieldLabel>
        <Input id="first-name" placeholder="Jace" />
      </Field>
      <Field>
        <FieldLabel htmlFor="last-name">Last name</FieldLabel>
        <Input id="last-name" placeholder="Beleren" />
      </Field>
      <Field invalid>
        <FieldLabel htmlFor="handle">Handle</FieldLabel>
        <Input id="handle" defaultValue="j@ce!" aria-invalid />
        <FieldDescription>Only letters, numbers and underscores.</FieldDescription>
        <FieldError>Handle contains invalid characters.</FieldError>
      </Field>
    </FieldGroup>
  ),
};

/**
 * A visually hidden child (a keyboard hint, a status) keeps its 1px box: stretching it to the field
 * width let its unwrapped text overflow and scroll the mobile filter sheet sideways.
 */
export const ScreenReaderOnlyChild: Story = {
  render: () => (
    <Field className="w-60">
      <FieldLabel htmlFor="card-type">Card type</FieldLabel>
      <Input id="card-type" aria-describedby="card-type-hint" />
      <span id="card-type-hint" className="sr-only">
        Press Enter to add a term, Backspace on an empty field to remove the last one.
      </span>
    </Field>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Card type' });
    await expect(input).toHaveAccessibleDescription(
      'Press Enter to add a term, Backspace on an empty field to remove the last one.'
    );
    // The sr-only box stays 1px wide instead of its full unwrapped text width.
    const hint = canvasElement.querySelector('#card-type-hint');
    await expect(hint?.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};
