import { useState, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { SheetStack, SheetStackPage, SheetStackRoot } from './SheetStack';
import { SheetStackRow } from './SheetStackRow';

const KEYWORDS = ['Flying', 'Trample', 'Deathtouch', 'First strike'];
const onRemoveSpy = fn();

/** A sheet-sized frame: the row sits in the stack root and opens its sub-page. */
function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="w-80 rounded-surface border border-border-subtle bg-surface p-4">
      <SheetStack rootTitle="Filters">
        <SheetStackRoot>
          {children}
          <SheetStackPage id="page" title="Keyword" backLabel="Back to filters">
            <p className="text-text-muted">Options…</p>
          </SheetStackPage>
        </SheetStackRoot>
      </SheetStack>
    </div>
  );
}

/** A multiple choice: the selection as removable chips, owned here. */
function ChipsExample({
  initial,
  onRemove,
}: {
  initial: string[];
  onRemove?: (v: string) => void;
}) {
  const [values, setValues] = useState(initial);
  return (
    <Frame>
      <SheetStackRow
        label="Keyword"
        placeholder="Any keyword"
        pageId="page"
        chips={values.map((value) => ({ value, label: value }))}
        onRemove={(value) => {
          onRemove?.(value);
          setValues((current) => current.filter((item) => item !== value));
        }}
        removeLabel={(label) => `Remove ${label}`}
      />
    </Frame>
  );
}

const meta = {
  title: 'Components/UI/SheetStackRow',
  component: SheetStackRow,
  parameters: {
    layout: 'centered',
    controls: { disable: true },
    viewport: { defaultViewport: 'mobile1' },
  },
  args: { label: 'Format', placeholder: 'Any format', pageId: 'page' },
  render: (args) => (
    <Frame>
      <SheetStackRow {...args} />
    </Frame>
  ),
} satisfies Meta<typeof SheetStackRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Nothing chosen: the placeholder, muted. Pointer and keyboard both open the page. */
export const Empty: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Named by its visible label, described by the selection (here the placeholder).
    const field = canvas.getByRole('button', { name: 'Format' });
    await expect(field).toHaveAccessibleDescription('Any format');

    await userEvent.click(field);
    const back = canvas.getByRole('button', { name: 'Back to filters' });
    await waitFor(() => expect(back).toHaveFocus());
    await userEvent.click(back);
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Format' })).toHaveFocus());

    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );
  },
};

/** A single choice shows as text; the label opens the page too. */
export const SingleValue: Story = {
  args: { value: 'Commander' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Format' })).toHaveAccessibleDescription(
      'Commander'
    );
    await userEvent.click(canvas.getByText('Format'));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );
  },
};

/**
 * A multiple choice: every chip shows, wrapping onto more rows; each removes by pointer or keyboard,
 * and focus stays in the field. Pressing anywhere else on the box opens the page.
 */
export const Chips: Story = {
  render: () => <ChipsExample initial={KEYWORDS} onRemove={onRemoveSpy} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('button', { name: 'Keyword' });
    await expect(field).toHaveAccessibleDescription('Flying, Trample, Deathtouch, First strike');
    // Four chips wrap: the box grows past the 44px floor.
    await expect(field.parentElement?.getBoundingClientRect().height).toBeGreaterThan(44);

    await userEvent.click(canvas.getByRole('button', { name: 'Remove Trample' }));
    await expect(onRemoveSpy).toHaveBeenCalledWith('Trample');
    await expect(canvas.queryByRole('button', { name: 'Remove Trample' })).toBeNull();
    await waitFor(() => expect(field).toHaveFocus());

    canvas.getByRole('button', { name: 'Remove Flying' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(field).toHaveAccessibleDescription('Deathtouch, First strike');
    // Removing never opened the page.
    await expect(canvas.queryByRole('button', { name: 'Back to filters' })).toBeNull();

    await userEvent.click(field);
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );
  },
};

/** One chip keeps the field at its lg height. */
export const OneChip: Story = {
  render: () => <ChipsExample initial={['Flying']} />,
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('button', { name: 'Keyword' });
    await expect(field.parentElement?.getBoundingClientRect().height).toBe(44);
  },
};
