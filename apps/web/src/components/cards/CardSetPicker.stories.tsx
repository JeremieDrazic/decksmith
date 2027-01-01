import { SheetStack, SheetStackRoot } from '@decksmith/web-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import '../../i18n';
import { CardSetPicker } from './CardSetPicker';
import { SAMPLE_CARD_SETS } from './card-sets.fixture';
import { withCardsApi } from './connected/with-cards-api.fixture';

const SETS = SAMPLE_CARD_SETS;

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
  // The edition symbols fetch their own drawing: a query cache and a stub API client.
  decorators: [
    withCardsApi,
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

/** Several editions selected: the trigger summarises them (chips live in the active filters). */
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
 * Narrow viewports: the edition row opens a sub-page rendering the picker inline (search on top,
 * checklist below) instead of a popup over the sheet. Ticking an edition (pointer) updates the row's count on return; the search field
 * narrows the list.
 */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <MobileControlled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The field is named by its label, described by its value, and opens the sub-page.
    const field = canvas.getByRole('button', { name: 'Edition' });
    await expect(field).toHaveAccessibleDescription('All editions');
    await userEvent.click(field);
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );

    // The search field narrows the checklist, then tick the remaining edition.
    await userEvent.type(
      canvas.getByRole('combobox', { name: 'Edition Search editions' }),
      'Commander'
    );
    await userEvent.click(canvas.getByRole('option', { name: 'Commander Masters' }));
    await expect(canvas.getByRole('option', { name: 'Commander Masters' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    // Back returns to the filters; the field now shows the edition as a chip.
    await userEvent.click(canvas.getByRole('button', { name: 'Back to filters' }));
    await expect(canvas.getByRole('button', { name: 'Edition' })).toHaveAccessibleDescription(
      'Commander Masters'
    );
  },
};

/**
 * A selected code the list does not know (a hand-edited URL): it stays selected and labelled by its
 * code, under a heading of its own rather than under the last edition's.
 */
export const UnknownEdition: Story = {
  args: { value: ['xyz'], sets: SETS },
  render: (args) => <CardSetPicker {...args} />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: 'Edition' });
    await expect(trigger).toHaveTextContent('XYZ');
    await userEvent.click(trigger);
    const body = within(document.body);
    const search = await body.findByRole('combobox', { name: 'Search editions' });
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.type(search, 'xyz');
    await expect(await body.findByRole('option', { name: 'XYZ' })).toBeVisible();
    // It heads a group of its own, with no year: it belongs to no edition of the list.
    await waitFor(() =>
      expect(
        [...document.querySelectorAll('[data-slot=option-group-heading]')].map(
          (heading) => heading.textContent
        )
      ).toEqual(['XYZ'])
    );
  },
};

/**
 * A set is selected (e.g. from the URL) before the list has loaded. The trigger still shows
 * the code rather than dropping the selection silently.
 */
export const SelectedBeforeListLoads: Story = {
  args: { value: ['fdn'], sets: [] },
  render: (args) => <CardSetPicker {...args} />,
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('combobox', { name: 'Edition' })
    ).toHaveTextContent('FDN');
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
  // Picking a set commits its code (pointer) and the popup stays open; its search narrows and the
  // keyboard adds a second; ticking again drops just that edition. The trigger summarises.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    // The popup floats in a portal on the document body, so its search and options are queried
    // there; the trigger stays in the story canvas.
    const body = within(document.body);
    const trigger = canvas.getByRole('combobox', { name: 'Edition' });

    await userEvent.click(trigger);
    const search = await body.findByRole('combobox', { name: 'Search editions' });
    await waitFor(() => expect(search).toHaveFocus());
    // Once the popup has finished opening (the virtual list mounts its rows a commit later).
    await waitFor(() =>
      expect(body.getByRole('option', { name: 'Foundations Jumpstart' })).toBeVisible()
    );
    // Every edition heads a group with its year: Foundations over its sub-editions, a lone
    // edition alone.
    await waitFor(() =>
      expect(
        [...document.querySelectorAll('[data-slot=option-group-heading]')].map(
          (heading) => heading.textContent
        )
      ).toEqual(['Foundations2024', 'Commander Masters2023', 'Limited Edition Alpha1993'])
    );
    await expect(body.getByRole('option', { name: 'Commander Masters' })).toBeVisible();
    // Each edition leads with its symbol, drawn once fetched; Alpha has none and shows its code.
    const drawn = body.getByRole('option', { name: 'Foundations Jumpstart' });
    await waitFor(() => expect(drawn.querySelector('[data-slot=set-symbol] path')).not.toBeNull());
    await expect(
      body
        .getByRole('option', { name: 'Limited Edition Alpha' })
        .querySelector('[data-slot=set-symbol]')
    ).toHaveTextContent('LEA');
    await userEvent.click(body.getByRole('option', { name: 'Foundations' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn']);

    await userEvent.type(search, 'Commander');
    await expect(body.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(['fdn', 'cmm']);
    // Each pick shows as a removable chip in the trigger.
    await expect(canvas.getByRole('button', { name: 'Remove Commander Masters' })).toBeVisible();

    await userEvent.clear(search);
    await userEvent.click(body.getByRole('option', { name: 'Foundations' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(['cmm']);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger).toHaveTextContent('Commander Masters');
  },
};
