import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import type { Format } from '@decksmith/schema/primitives/enums';
import { SheetStack, SheetStackRoot } from '@decksmith/web-ui';

import '../../i18n';
import { CardFormatPicker } from './CardFormatPicker';

/** Stateful host so the picker reflects the selection, as on the real page. */
function Controlled({ wide = true, initial = [] }: { wide?: boolean; initial?: Format[] }) {
  const [formats, setFormats] = useState<Format[]>(initial);
  return (
    <CardFormatPicker id="format" formats={formats} onFormatsChange={setFormats} wide={wide} />
  );
}

/** Mobile host: the picker's row + sub-page need a `SheetStack`, as the filter drawer provides. */
function MobileControlled({ initial }: { initial?: Format[] }) {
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
  args: { id: 'format', formats: [], onFormatsChange: fn(), wide: true },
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

/** Two formats selected: cards legal in Commander or Modern, as chips in the trigger. */
export const Selected: Story = { render: () => <Controlled initial={['commander', 'modern']} /> };

/**
 * Narrow viewports: a labelled field showing the selection as removable chips, opening a sub-page
 * (no popover stacked over the sheet) that renders the same searchable list inline. Several
 * formats can be picked; Back returns with them shown in the field.
 */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <MobileControlled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The field opens the sub-page and focus moves to Back.
    await userEvent.click(canvas.getByRole('button', { name: 'Format' }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );

    // The search narrows the list; picking keeps the sub-page open, so a second format follows.
    const search = canvas.getByRole('combobox', { name: 'Format Search formats' });
    await userEvent.type(search, 'mod');
    await expect(canvas.getAllByRole('option')).toHaveLength(1);
    await userEvent.click(canvas.getByRole('option', { name: 'Modern' }));
    await userEvent.clear(search);
    await userEvent.click(canvas.getByRole('option', { name: 'Commander' }));
    await expect(canvas.getByRole('option', { name: 'Modern' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    // Back returns; the field shows both, in the schema's order, each removable from there.
    await userEvent.click(canvas.getByRole('button', { name: 'Back to filters' }));
    const field = canvas.getByRole('button', { name: 'Format' });
    await waitFor(() => expect(field).toHaveAccessibleDescription('Commander, Modern'));
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Modern' }));
    await waitFor(() => expect(field).toHaveAccessibleDescription('Commander'));
  },
};

export const Interaction: Story = {
  args: { onFormatsChange: fn() },
  render: function Render(args) {
    const [formats, setFormats] = useState<Format[]>([]);
    return (
      <CardFormatPicker
        id="format"
        wide
        formats={formats}
        onFormatsChange={(next) => {
          args.onFormatsChange(next);
          setFormats(next);
        }}
      />
    );
  },
  // The trigger names itself "Format"; it opens by keyboard and closes on Escape with focus
  // returning; its popup search narrows the list, and the popup stays open while several formats
  // are picked (pointer and keyboard), kept in the schema's order; a chip removes one.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole('combobox', { name: 'Format' });
    await expect(trigger).toHaveTextContent('All formats');

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(trigger).toHaveFocus());

    await userEvent.click(trigger);
    const search = await body.findByRole('combobox', { name: 'Search formats' });
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.type(search, 'mod');
    await userEvent.click(await body.findByRole('option', { name: 'Modern' }));
    await expect(args.onFormatsChange).toHaveBeenLastCalledWith(['modern']);
    await userEvent.clear(search);
    await userEvent.type(search, 'comm');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onFormatsChange).toHaveBeenLastCalledWith(['commander', 'modern']);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Commander' }));
    await expect(args.onFormatsChange).toHaveBeenLastCalledWith(['modern']);
  },
};
