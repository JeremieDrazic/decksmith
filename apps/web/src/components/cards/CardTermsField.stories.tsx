import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import '../../i18n';
import { CardTermsField } from './CardTermsField';

/** Stateful host so committed terms accumulate as the story drives the field. */
function Controlled({ kind, initial = [] }: { kind: 'cardType' | 'oracle'; initial?: string[] }) {
  const [terms, setTerms] = useState<string[]>(initial);
  return <CardTermsField kind={kind} terms={terms} onTermsChange={setTerms} />;
}

const meta = {
  title: 'Components/Cards/CardTermsField',
  component: CardTermsField,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { kind: 'cardType', terms: [], onTermsChange: () => {} },
} satisfies Meta<typeof CardTermsField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled kind="cardType" /> };

export const WithTerms: Story = {
  render: () => <Controlled kind="cardType" initial={['Legendary', 'Creature']} />,
};

/** The same field for oracle text — a different label and suggestion list. */
export const Oracle: Story = { render: () => <Controlled kind="oracle" initial={['Flying']} /> };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled kind="cardType" />,
};

export const Interaction: Story = {
  render: () => <Controlled kind="cardType" />,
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

    // Backspace on an empty input removes the last term (Goblin), keeping Creature.
    await userEvent.type(input, '{Backspace}');
    await expect(canvas.queryByRole('button', { name: 'Remove Goblin' })).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Remove Creature' })).toBeInTheDocument();

    // The tag's dismiss removes it by pointer.
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Creature' }));
    await expect(canvas.queryByRole('button', { name: 'Remove Creature' })).toBeNull();
  },
};
