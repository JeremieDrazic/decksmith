import { SheetStack, SheetStackRoot } from '@decksmith/web-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import type { KeywordsOp } from '@decksmith/schema/card/search';

import '../../i18n';
import { CardKeywordPicker } from './CardKeywordPicker';

const KEYWORDS = ['Flash', 'Flying', 'Trample', 'Haste', 'Ward', 'Deathtouch', 'Lifelink'];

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

// The popup floats in a portal on the document body, so its content is queried there.
const body = within(document.body);

async function openPicker(canvasElement: HTMLElement) {
  await userEvent.click(within(canvasElement).getByRole('combobox', { name: 'Keyword' }));
  await waitFor(() =>
    expect(body.getByRole('combobox', { name: 'Search keywords' })).toHaveFocus()
  );
}

/** No keyword selected: the trigger shows the "Any keyword" placeholder. */
export const Empty: Story = {
  render: () => <Controlled />,
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('combobox', { name: 'Keyword' })
    ).toHaveTextContent('Any keyword');
  },
};

/**
 * The evergreen keywords are one-click chips under the field, as the card-type suggestions: a picked
 * one joins the trigger and leaves the row. The popup list stays one flat list.
 */
export const Evergreen: Story = {
  render: () => <Controlled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const suggestions = canvas.getByRole('group', { name: 'Suggestions · Keyword' });
    await userEvent.click(within(suggestions).getByRole('button', { name: 'Flying' }));
    await expect(canvas.getByRole('button', { name: 'Remove Flying' })).toBeVisible();
    await expect(
      within(suggestions).queryByRole('button', { name: 'Flying' })
    ).not.toBeInTheDocument();
    // Focus moves to the next chip and the pick is announced; the keyboard picks on from there.
    await expect(within(suggestions).getByRole('button', { name: 'Trample' })).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('Added Flying.');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { name: 'Remove Trample' })).toBeVisible();
    await openPicker(canvasElement);
    await expect(body.queryByRole('group', { name: 'Evergreen' })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
  },
};

/**
 * Nothing selected: the operator is labelled and can already be set; a hint says it acts from the
 * second keyword. Clicking its label focuses the chosen item.
 */
export const OperatorBeforePicking: Story = {
  render: () => <Controlled />,
  play: async ({ canvasElement }) => {
    await openPicker(canvasElement);
    const operator = body.getByRole('toolbar', { name: 'Cards with' });
    await expect(operator).toHaveAccessibleDescription(
      'Applies once two or more keywords are selected.'
    );
    await userEvent.click(body.getByText('Cards with'));
    await expect(within(operator).getByRole('button', { name: 'Any' })).toHaveFocus();
    const all = within(operator).getByRole('button', { name: 'All' });
    await userEvent.click(all);
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    // Pressing the chosen item again keeps it: a one-of choice never empties.
    await userEvent.click(all);
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    // Full width of the popup.
    await expect(operator.getBoundingClientRect().width).toBeGreaterThan(200);
    await userEvent.keyboard('{Escape}');
  },
};

/** Two or more keywords: the operator is enabled, defaulting to "Any" (OR), with no hint. */
export const MultipleSelected: Story = {
  render: () => <Controlled initial={['Flying', 'Trample']} />,
  play: async ({ canvasElement }) => {
    await openPicker(canvasElement);
    const operator = body.getByRole('toolbar', { name: 'Cards with' });
    await expect(within(operator).getByRole('button', { name: 'Any' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(operator).not.toHaveAttribute('aria-describedby');
    await userEvent.keyboard('{Escape}');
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
 * Narrow viewports: the keyword row opens a sub-page rendering the picker inline, with the any/all
 * operator above the search — all inline, no popup over the sheet. Switching the operator and
 * returning keeps the selection, shown as removable chips in the field.
 */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <MobileControlled initial={['Flying', 'Trample']} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The field shows the selection as chips and opens the sub-page (focus to Back).
    const field = canvas.getByRole('button', { name: 'Keyword' });
    await expect(field).toHaveAccessibleDescription('Flying, Trample');
    await userEvent.click(field);
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );

    // Both are checked in the list, and the operator is enabled (two selected): switch it to All.
    await expect(canvas.getByRole('option', { name: 'Flying' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    const operator = canvas.getByRole('toolbar', { name: 'Cards with' });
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

    // Back returns to the filters; the field still shows both, each removable from there.
    await userEvent.click(canvas.getByRole('button', { name: 'Back to filters' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Trample' }));
    await expect(canvas.getByRole('button', { name: 'Keyword' })).toHaveAccessibleDescription(
      'Flying'
    );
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
      within(canvasElement).getByRole('button', { name: 'Remove Flying' })
    ).toBeVisible();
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
  // keyboard adds a second; the operator in the header switches to "All" (AND) without closing the
  // popup, and its hint goes once two are selected; removing a chip drops just that keyword.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('combobox', { name: 'Keyword' });

    await openPicker(canvasElement);
    const search = body.getByRole('combobox', { name: 'Search keywords' });
    await userEvent.click(body.getByRole('option', { name: 'Flying' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['Flying']);
    const all = () =>
      within(body.getByRole('toolbar', { name: 'Cards with' })).getByRole('button', {
        name: 'All',
      });
    await expect(all()).toBeEnabled();

    await userEvent.type(search, 'Trample');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['Flying', 'Trample']);

    await userEvent.click(all());
    await expect(args.onOpChange).toHaveBeenLastCalledWith('and');
    await expect(all()).toHaveAttribute('aria-pressed', 'true');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Flying' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['Trample']);
    // The operator is the user's choice: it stays on "All" with one keyword left.
    await openPicker(canvasElement);
    await expect(all()).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Escape}');
  },
};
