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
function Controlled({ wide = true, initial }: { wide?: boolean; initial?: string }) {
  const [set, setSet] = useState<string | undefined>(initial);
  return <CardSetPicker id="edition" set={set} onSetChange={setSet} sets={SETS} wide={wide} />;
}

const meta = {
  title: 'Components/Cards/CardSetPicker',
  component: CardSetPicker,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { id: 'edition', set: undefined, onSetChange: fn(), sets: SETS, wide: true },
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

/** No set selected — the combobox is empty and offers "All editions". */
export const Empty: Story = { render: () => <Controlled /> };

/** A set selected. */
export const Selected: Story = { render: () => <Controlled initial="fdn" /> };

/** Narrow viewports: the same combobox, sized up for the touch target. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <Controlled wide={false} />,
};

/**
 * A set is selected (e.g. from the URL) before the list has loaded. The control still
 * shows the code rather than reading, misleadingly, as "All editions".
 */
export const SelectedBeforeListLoads: Story = {
  args: { set: 'fdn', sets: [] },
  render: (args) => <CardSetPicker {...args} />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('combobox', { name: 'Edition' });
    await expect(input).toHaveValue('FDN');
  },
};

export const Interaction: Story = {
  args: { onSetChange: fn() },
  render: function Render(args) {
    const [set, setSet] = useState<string | undefined>();
    return (
      <CardSetPicker
        id="edition"
        wide
        sets={SETS}
        set={set}
        onSetChange={(next) => {
          args.onSetChange(next);
          setSet(next);
        }}
      />
    );
  },
  // Picking a set commits its code (pointer), typeahead narrows then keyboard
  // selects, and "All editions" clears it.
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: 'Edition' });

    await userEvent.click(input);
    await userEvent.click(canvas.getByRole('option', { name: 'Foundations' }));
    await expect(args.onSetChange).toHaveBeenLastCalledWith('fdn');
    await waitFor(() => expect(input).toHaveValue('Foundations'));

    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, 'Commander');
    await expect(canvas.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onSetChange).toHaveBeenLastCalledWith('cmm');

    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.click(canvas.getByRole('option', { name: 'All editions' }));
    // Clearing to "All editions" empties the combobox value; the stateful render
    // reflecting that proves onSetChange cleared the filter.
    await waitFor(() => expect(input).toHaveValue(''));
  },
};
