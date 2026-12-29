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
 * The evergreen keywords lead the list under their own heading, then every other keyword; only
 * those present in the vocabulary appear.
 */
export const Evergreen: Story = {
  render: () => <Controlled />,
  play: async ({ canvasElement }) => {
    await openPicker(canvasElement);
    const evergreen = body.getByRole('group', { name: 'Evergreen' });
    await expect(
      within(evergreen)
        .getAllByRole('option')
        .map((o) => o.textContent)
    ).toEqual(['Flying', 'Trample', 'Deathtouch', 'Lifelink', 'Haste']);
    const rest = body.getByRole('group', { name: 'All keywords' });
    await expect(
      within(rest)
        .getAllByRole('option')
        .map((o) => o.textContent)
    ).toEqual(['Flash', 'Ward']);
    await userEvent.keyboard('{Escape}');
  },
};

/**
 * One keyword: the operator is in the popup header but disabled, with a hint saying why. It is
 * always shown, so nothing moves when the second keyword is picked.
 */
export const SingleSelected: Story = {
  render: () => <Controlled initial={['Flying']} />,
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Remove Flying' })
    ).toBeVisible();
    await openPicker(canvasElement);
    const operator = body.getByRole('radiogroup', { name: 'Match keywords' });
    await expect(within(operator).getByRole('radio', { name: 'All' })).toBeDisabled();
    await expect(operator).toHaveAccessibleDescription(
      'Pick two or more keywords to combine them.'
    );
    await userEvent.keyboard('{Escape}');
  },
};

/** Two or more keywords: the operator is enabled, defaulting to "Any" (OR), with no hint. */
export const MultipleSelected: Story = {
  render: () => <Controlled initial={['Flying', 'Trample']} />,
  play: async ({ canvasElement }) => {
    await openPicker(canvasElement);
    const operator = body.getByRole('radiogroup', { name: 'Match keywords' });
    await expect(within(operator).getByRole('radio', { name: 'Any' })).toHaveAttribute(
      'aria-checked',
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

    // Both are checked in the list, and the operator is enabled (two selected): switch it to All.
    await expect(canvas.getByRole('option', { name: 'Flying' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    const operator = canvas.getByRole('radiogroup', { name: 'Match keywords' });
    // Above the search, so a long list never pushes it out of reach.
    const search = canvas.getByRole('combobox', { name: 'Keyword Search keywords' });
    await expect(
      operator.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    await userEvent.click(within(operator).getByRole('radio', { name: 'All' }));
    await expect(within(operator).getByRole('radio', { name: 'All' })).toHaveAttribute(
      'aria-checked',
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
  // keyboard adds a second; the operator in the header then enables and switches to "All" (AND)
  // without closing the popup; removing a chip drops just that keyword and disables it again.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('combobox', { name: 'Keyword' });

    await openPicker(canvasElement);
    const search = body.getByRole('combobox', { name: 'Search keywords' });
    await userEvent.click(body.getByRole('option', { name: 'Flying' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['Flying']);
    const all = () =>
      within(body.getByRole('radiogroup', { name: 'Match keywords' })).getByRole('radio', {
        name: 'All',
      });
    await expect(all()).toBeDisabled();

    await userEvent.type(search, 'Trample');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['Flying', 'Trample']);

    await userEvent.click(all());
    await expect(args.onOpChange).toHaveBeenLastCalledWith('and');
    await expect(all()).toHaveAttribute('aria-checked', 'true');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Flying' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['Trample']);
    await openPicker(canvasElement);
    await expect(all()).toBeDisabled();
    await userEvent.keyboard('{Escape}');
  },
};
