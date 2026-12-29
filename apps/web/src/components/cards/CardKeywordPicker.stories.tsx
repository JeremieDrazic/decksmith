import { SheetStack, SheetStackRoot } from '@decksmith/web-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import type { KeywordsOp } from '@decksmith/schema/card/search';

import '../../i18n';
import { CardKeywordPicker } from './CardKeywordPicker';

const KEYWORDS = ['Flying', 'Trample', 'Haste', 'Deathtouch', 'Lifelink'];

/** Stateful host so the combobox and operator reflect the selection, as on the real page. */
function Controlled({
  wide = true,
  initial = [],
  initialOp,
}: {
  wide?: boolean;
  initial?: string[];
  initialOp?: KeywordsOp;
}) {
  const [value, setValue] = useState<string[]>(initial);
  const [op, setOp] = useState<KeywordsOp | undefined>(initialOp);
  return (
    <CardKeywordPicker
      id="keyword"
      value={value}
      op={op}
      keywords={KEYWORDS}
      onChange={setValue}
      onOpChange={setOp}
      wide={wide}
    />
  );
}

const meta = {
  title: 'Components/Cards/CardKeywordPicker',
  component: CardKeywordPicker,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    id: 'keyword',
    value: [],
    op: undefined,
    keywords: KEYWORDS,
    onChange: fn(),
    onOpChange: fn(),
    wide: true,
  },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardKeywordPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

/** No keyword selected — the combobox shows the "Any keyword" placeholder, no operator. */
export const Empty: Story = { render: () => <Controlled /> };

/** One keyword: the trigger names it, but the any/all operator stays hidden (it is meaningless). */
export const SingleSelected: Story = {
  render: () => <Controlled initial={['Flying']} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('combobox', { name: 'Keyword' })).toHaveTextContent('Flying');
    await expect(canvas.queryByRole('toolbar', { name: 'Match keywords' })).not.toBeInTheDocument();
  },
};

/** Two or more keywords: the any/all operator appears, defaulting to "Any" (OR). */
export const MultipleSelected: Story = {
  render: () => <Controlled initial={['Flying', 'Trample']} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('toolbar', { name: 'Match keywords' });
    await expect(within(group).getByRole('button', { name: 'Any' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  },
};

/** Narrow viewports live inside the filter sheet's stack, so the picker needs a SheetStack host. */
function MobileControlled({ initial = [] }: { initial?: string[] }) {
  return (
    <SheetStack>
      <SheetStackRoot>
        <Controlled wide={false} initial={initial} />
      </SheetStackRoot>
    </SheetStack>
  );
}

/**
 * Narrow viewports: the keyword row opens a sub-page rendering the picker inline and, once two are
 * selected, the any/all operator — all inline, no popup over the sheet. Switching the operator and
 * returning keeps the selection; the row reports the count.
 */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <MobileControlled initial={['Flying', 'Trample']} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The row reports the count and opens the sub-page (focus to Back).
    await userEvent.click(canvas.getByRole('button', { name: 'Keyword 2 selected' }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );

    // Both are checked in the list, and the operator is present (two selected) — switch it to All.
    await expect(canvas.getByRole('option', { name: 'Flying' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    const operator = canvas.getByRole('toolbar', { name: 'Match keywords' });
    // Above the search, so a long list never pushes it out of reach.
    const search = canvas.getByRole('combobox', { name: 'Keyword Search keywords' });
    await expect(
      operator.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    await userEvent.click(within(operator).getByRole('button', { name: 'All' }));
    await expect(within(operator).getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Back returns to the filters; the row still reports both selections.
    await userEvent.click(canvas.getByRole('button', { name: 'Back to filters' }));
    await expect(canvas.getByRole('button', { name: 'Keyword 2 selected' })).toBeInTheDocument();
  },
};

/**
 * A keyword is selected (e.g. from the URL) before the list has loaded. The trigger still
 * shows the value rather than dropping the selection silently.
 */
export const SelectedBeforeListLoads: Story = {
  args: { value: ['Flying'], keywords: [] },
  render: (args) => <CardKeywordPicker {...args} />,
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('combobox', { name: 'Keyword' })
    ).toHaveTextContent('Flying');
  },
};

export const Interaction: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string[]>([]);
    const [op, setOp] = useState<KeywordsOp>();
    return (
      <CardKeywordPicker
        id="keyword"
        wide
        keywords={KEYWORDS}
        value={value}
        op={op}
        onChange={(next) => {
          args.onChange(next);
          setValue(next);
        }}
        onOpChange={(next) => {
          args.onOpChange(next);
          setOp(next);
        }}
      />
    );
  },
  // Picking a keyword commits it (pointer) and the popup stays open; its search narrows and the
  // keyboard adds a second; the operator then appears and toggles to "All" (AND); unticking drops
  // just that keyword and, back at one, hides the operator again.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // The popup floats in a portal on the document body, so its search and options are queried
    // there; the trigger and the operator toolbar stay in the story canvas.
    const body = within(document.body);
    const trigger = canvas.getByRole('combobox', { name: 'Keyword' });

    await userEvent.click(trigger);
    const search = await body.findByRole('combobox', { name: 'Search keywords' });
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.click(body.getByRole('option', { name: 'Flying' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['Flying']);
    // One keyword: no operator yet.
    await expect(canvas.queryByRole('toolbar', { name: 'Match keywords' })).not.toBeInTheDocument();

    await userEvent.type(search, 'Trample');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['Flying', 'Trample']);

    // Operator now present (outside the popup, so pressing it closes the popup); switch to "All".
    const allToggle = canvas.getByRole('button', { name: 'All' });
    await userEvent.click(allToggle);
    await expect(args.onOpChange).toHaveBeenLastCalledWith('and');
    await expect(allToggle).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(trigger);
    await userEvent.click(await body.findByRole('option', { name: 'Flying' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['Trample']);
    await expect(canvas.queryByRole('toolbar', { name: 'Match keywords' })).not.toBeInTheDocument();
  },
};
