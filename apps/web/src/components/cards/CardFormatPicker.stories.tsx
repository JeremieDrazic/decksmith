import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import type { Format } from '@decksmith/schema/primitives/enums';
import { SheetStack, SheetStackRoot } from '@decksmith/web-ui';

import '../../i18n';
import { CardFormatPicker } from './CardFormatPicker';

/** Stateful host so the picker reflects the selection, as on the real page. */
function Controlled({ wide = true, initial }: { wide?: boolean; initial?: Format }) {
  const [format, setFormat] = useState<Format | undefined>(initial);
  return <CardFormatPicker id="format" format={format} onFormatChange={setFormat} wide={wide} />;
}

/** Mobile host: the picker's row + sub-page need a `SheetStack`, as the filter drawer provides. */
function MobileControlled({ initial }: { initial?: Format }) {
  return (
    <SheetStack>
      <SheetStackRoot>
        <Controlled wide={false} initial={initial} />
      </SheetStackRoot>
    </SheetStack>
  );
}

const meta = {
  title: 'Components/Cards/CardFormatPicker',
  component: CardFormatPicker,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { id: 'format', format: undefined, onFormatChange: fn(), wide: true },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardFormatPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { render: () => <Controlled /> };

/** No format selected — the trigger reads "All formats". */
export const Empty: Story = { render: () => <Controlled /> };

/** A format selected. */
export const Selected: Story = { render: () => <Controlled initial="modern" /> };

/**
 * Narrow viewports: a row that opens a full-sheet sub-page (no popover stacked over the sheet)
 * rendering the same searchable list inline. The search narrows it; picking a format selects it and
 * returns.
 */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <MobileControlled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The row opens the sub-page and focus moves to Back.
    await userEvent.click(canvas.getByRole('button', { name: 'Format' }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );

    // The search narrows the list; picking a format selects it and returns, showing the selection.
    await userEvent.type(canvas.getByRole('combobox', { name: 'Format Search formats' }), 'mod');
    await expect(canvas.getAllByRole('option')).toHaveLength(1);
    await userEvent.click(canvas.getByRole('option', { name: 'Modern' }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Format' })).toHaveAccessibleDescription('Modern')
    );
    await expect(canvas.queryByRole('button', { name: 'Back to filters' })).toBeNull();

    // Reopening starts from an empty search with every format listed again.
    await userEvent.click(canvas.getByRole('button', { name: 'Format' }));
    await expect(canvas.getByRole('combobox', { name: 'Format Search formats' })).toHaveValue('');
    await expect(canvas.getByRole('option', { name: 'Standard' })).toBeInTheDocument();
  },
};

export const Interaction: Story = {
  args: { onFormatChange: fn() },
  render: function Render(args) {
    const [format, setFormat] = useState<Format | undefined>();
    return (
      <CardFormatPicker
        id="format"
        wide
        format={format}
        onFormatChange={(next) => {
          args.onFormatChange(next);
          setFormat(next);
        }}
      />
    );
  },
  // The trigger names itself "Format" and shows the value; its popup search narrows the list;
  // picking a format commits it and "All formats" clears it (pointer); it opens/closes by keyboard
  // with focus returning.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole('combobox', { name: 'Format' });
    await expect(trigger).toHaveTextContent('All formats');

    // Keyboard first, from the closed initial state: the trigger opens on Enter and closes on
    // Escape (asserted via aria-expanded, a state attribute not subject to the popup's
    // open/close transition), focus returning to it.
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    // Focus returns to the trigger after the close transition, so wait for it.
    await waitFor(() => expect(trigger).toHaveFocus());

    // Pointer: picking a format commits it. Wait for the popup to fully close before
    // reopening (Base UI runs an open/close transition).
    await userEvent.click(trigger);
    const search = await body.findByRole('combobox', { name: 'Search formats' });
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.type(search, 'mod');
    await userEvent.click(await body.findByRole('option', { name: 'Modern' }));
    await expect(args.onFormatChange).toHaveBeenLastCalledWith('modern');
    await waitFor(() => expect(trigger).toHaveTextContent('Modern'));
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));

    // "All formats" clears it.
    await userEvent.click(trigger);
    await userEvent.click(await body.findByRole('option', { name: 'All formats' }));
    // The stateful render reflecting "All formats" proves onFormatChange cleared it.
    await waitFor(() => expect(trigger).toHaveTextContent('All formats'));
  },
};
