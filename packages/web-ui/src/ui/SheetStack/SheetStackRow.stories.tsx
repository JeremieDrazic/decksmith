import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { SheetStack, SheetStackPage, SheetStackRoot } from './SheetStack';
import { SheetStackRow } from './SheetStackRow';

/** A row inside a minimal stack, wired to a single "Format" sub-page. */
function Demo() {
  return (
    <div className="w-80 rounded-surface border border-border-subtle bg-surface p-4">
      <SheetStack>
        <SheetStackRoot>
          <SheetStackRow label="Format" value="Any format" pageId="format" />
          <SheetStackPage id="format" title="Format" backLabel="Back to filters">
            <p className="text-text-muted">Format options…</p>
          </SheetStackPage>
        </SheetStackRoot>
      </SheetStack>
    </div>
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
  args: { label: 'Format', pageId: 'format' },
  render: () => <Demo />,
} satisfies Meta<typeof SheetStackRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Pointer and keyboard both open the row's page; its accessible name carries the current value. */
export const OpensItsPage: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The accessible name is "label, value", so the row announces its current selection.
    const row = canvas.getByRole('button', { name: 'Format Any format' });

    // Pointer: the row opens its page and focus moves to Back.
    await userEvent.click(row);
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );

    // Keyboard: Enter on the row opens it again after returning.
    await userEvent.click(canvas.getByRole('button', { name: 'Back to filters' }));
    canvas.getByRole('button', { name: 'Format Any format' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Back to filters' })).toHaveFocus()
    );
  },
};
