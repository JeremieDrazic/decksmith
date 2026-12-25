import { SheetStack, SheetStackRoot } from '@decksmith/web-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import '../../i18n';
import { CardSetPicker } from './CardSetPicker';

const SETS = [
  { code: 'fdn', name: 'Foundations' },
  { code: 'cmm', name: 'Commander Masters' },
  { code: 'lea', name: 'Limited Edition Alpha' },
];

/** Stateful host so the combobox reflects the selection, as on the real page. */
function Controlled({ wide = true, initial = [] }: { wide?: boolean; initial?: string[] }) {
  const [value, setValue] = useState<string[]>(initial);
  return <CardSetPicker id="edition" value={value} onChange={setValue} sets={SETS} wide={wide} />;
}

const meta = {
  title: 'Components/Cards/CardSetPicker',
  component: CardSetPicker,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { id: 'edition', value: [], onChange: fn(), sets: SETS, wide: true },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardSetPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

/** No set selected — the combobox is empty and shows the "Any edition" placeholder. */
export const Empty: Story = { render: () => <Controlled /> };

/** Several editions selected, each a removable chip. */
export const Selected: Story = { render: () => <Controlled initial={['fdn', 'cmm']} /> };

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
 * Narrow viewports: the edition row opens a sub-page with a searchable checklist instead of a popup
 * over the sheet. Ticking an edition (pointer) updates the row's count on return; the search field
 * narrows the list.
 */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <MobileControlled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The row announces its label and current value, and opens the sub-page (focus to Back).
    await userEvent.click(canvas.getByRole('button', { name: 'Edition All editions' }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );

    // The search field narrows the checklist, then tick the remaining edition.
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search editions' }), 'Commander');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Commander Masters' }));
    await expect(canvas.getByRole('checkbox', { name: 'Commander Masters' })).toBeChecked();

    // Back returns to the filters; the row now reports the selection count.
    await userEvent.click(canvas.getByRole('button', { name: 'Back to filters' }));
    await expect(canvas.getByRole('button', { name: 'Edition 1 selected' })).toBeInTheDocument();
  },
};

/**
 * A set is selected (e.g. from the URL) before the list has loaded. The chip still shows
 * the code rather than dropping the selection silently.
 */
export const SelectedBeforeListLoads: Story = {
  args: { value: ['fdn'], sets: [] },
  render: (args) => <CardSetPicker {...args} />,
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Remove FDN' })
    ).toBeInTheDocument();
  },
};

export const Interaction: Story = {
  args: { onChange: fn() },
  render: function Render(args) {
    const [value, setValue] = useState<string[]>([]);
    return (
      <CardSetPicker
        id="edition"
        wide
        sets={SETS}
        value={value}
        onChange={(next) => {
          args.onChange(next);
          setValue(next);
        }}
      />
    );
  },
  // Picking a set commits its code (pointer), the popup stays open, typeahead narrows and
  // the keyboard adds a second; each chip's remove button drops just that edition.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // The list popup floats in a portal on the document body, so options are queried there; the
    // field and its chips stay in the story canvas.
    const body = within(document.body);
    const input = canvas.getByRole('combobox', { name: 'Edition' });

    await userEvent.click(input);
    await userEvent.click(body.getByRole('option', { name: 'Foundations' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn']);

    await userEvent.type(input, 'Commander');
    await expect(body.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn', 'cmm']);

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Foundations' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['cmm']);
    await expect(
      canvas.queryByRole('button', { name: 'Remove Foundations' })
    ).not.toBeInTheDocument();
  },
};
