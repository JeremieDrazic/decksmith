import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fireEvent, userEvent, within } from 'storybook/test';

import type { MatchOp } from '@decksmith/schema/card/search';

import '../../i18n';
import { CardTermsField } from './CardTermsField';

/** Stateful host so committed terms accumulate as the story drives the field. */
function Controlled({ initial = [], wide }: { initial?: string[]; wide?: boolean }) {
  const [terms, setTerms] = useState<string[]>(initial);
  const [op, setOp] = useState<MatchOp | undefined>();
  return (
    <CardTermsField
      kind="cardType"
      terms={terms}
      onTermsChange={setTerms}
      op={op}
      onOpChange={setOp}
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardTermsField',
  component: CardTermsField,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    kind: 'cardType',
    terms: [],
    onTermsChange: () => {},
    op: undefined,
    onOpChange: () => {},
  },
} satisfies Meta<typeof CardTermsField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

export const WithTerms: Story = {
  render: () => <Controlled initial={['Legendary', 'Creature']} />,
};

export const Desktop: Story = {
  // wide = the DS desktop size (sm, 32px): the tag adapts down to seat in a single on-scale
  // row rather than inflating the control. On-scale height guard (real Chromium).
  render: () => <Controlled initial={['Creature']} wide />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Card type' });
    await expect(input.parentElement?.offsetHeight).toBe(32);
  },
};

/**
 * The any/all operator sits in the label row. All is the default for card type (a type line
 * accumulates its terms: "Legendary Creature"); Any widens to a type line with any term.
 */
export const Operator: Story = {
  render: () => <Controlled initial={['Instant', 'Artifact']} wide />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const operator = canvas.getByRole('group', { name: 'Card type match' });
    await expect(operator).toHaveAccessibleDescription(
      'Matches cards whose type line has any or all of the terms.'
    );
    const all = within(operator).getByRole('button', { name: 'All' });
    const any = within(operator).getByRole('button', { name: 'Any' });
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    // In the label row, before the field.
    await expect(
      operator.compareDocumentPosition(canvas.getByRole('textbox', { name: 'Card type' })) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    await userEvent.click(any);
    await expect(any).toHaveAttribute('aria-pressed', 'true');
    await expect(all).toHaveAttribute('aria-pressed', 'false');
  },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled />,
};

export const Interaction: Story = {
  render: () => <Controlled />,
  // A term is added by a suggestion button and by typing + Enter, removed by its tag's
  // dismiss and by Backspace on an empty input — pointer and keyboard both drive it, and
  // the committed terms are what the accessible result reflects.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Card type' });

    // A suggestion button commits its term (and then disappears from the suggestions).
    await userEvent.click(canvas.getByRole('button', { name: 'Creature' }));
    await expect(canvas.getByRole('button', { name: 'Remove Creature' })).toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: 'Creature' })).toBeNull();
    // Focus goes back to the input, so typing goes on without another click.
    await expect(input).toHaveFocus();

    // A case-variant duplicate is rejected (dedupe is case-insensitive) and announced in
    // the status region — still a single Creature term.
    await userEvent.type(input, 'creature{Enter}');
    await expect(canvas.getAllByRole('button', { name: 'Remove Creature' })).toHaveLength(1);
    await expect(canvas.getByRole('status')).toHaveTextContent('creature is already applied');
    await expect(input).toHaveValue('');

    // Typing a term and pressing Enter commits it; the input clears.
    await userEvent.type(input, 'Goblin{Enter}');
    await expect(canvas.getByRole('button', { name: 'Remove Goblin' })).toBeInTheDocument();
    await expect(input).toHaveValue('');

    // The Enter that confirms an IME composition (Japanese, Chinese…) belongs to the composition:
    // it does not commit the half-typed term.
    await userEvent.type(input, 'ゴブ');
    await fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    await expect(canvas.queryByRole('button', { name: 'Remove ゴブ' })).toBeNull();
    await expect(input).toHaveValue('ゴブ');
    await userEvent.clear(input);

    // Backspace on an empty input removes the last term (Goblin), keeping Creature.
    await userEvent.type(input, '{Backspace}');
    await expect(canvas.queryByRole('button', { name: 'Remove Goblin' })).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Remove Creature' })).toBeInTheDocument();

    // The tag's dismiss removes it by pointer.
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Creature' }));
    await expect(canvas.queryByRole('button', { name: 'Remove Creature' })).toBeNull();
    // The cross is gone with its chip: focus is on the input, never lost to the page.
    await expect(input).toHaveFocus();
  },
};
