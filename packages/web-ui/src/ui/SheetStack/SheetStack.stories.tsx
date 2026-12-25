import { ChevronRight } from 'lucide-react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../Button/Button';
import { SheetStack, SheetStackPage, SheetStackRoot, useSheetStack } from './SheetStack';

function FilterRow({ label, value, pageId }: { label: string; value: string; pageId: string }) {
  const { push } = useSheetStack();
  return (
    <Button
      variant="ghost"
      className="w-full justify-between"
      endIcon={<ChevronRight />}
      onClick={() => {
        push(pageId);
      }}
    >
      <span>{label}</span>
      <span className="text-text-muted">{value}</span>
    </Button>
  );
}

function OptionList({ options }: { options: string[] }) {
  return (
    <div className="flex flex-col gap-1">
      {options.map((option) => (
        <Button key={option} variant="ghost" className="w-full justify-start">
          {option}
        </Button>
      ))}
    </div>
  );
}

function Demo() {
  return (
    <div className="w-80 rounded-surface border border-border-subtle bg-surface p-4">
      <SheetStack>
        <SheetStackRoot>
          <div className="flex flex-col gap-2">
            <FilterRow label="Rarity" value="Any" pageId="rarity" />
            <FilterRow label="Format" value="Standard" pageId="format" />
          </div>
        </SheetStackRoot>
        <SheetStackPage id="rarity" title="Rarity" backLabel="Back to filters">
          <OptionList options={['Common', 'Uncommon', 'Rare', 'Mythic']} />
        </SheetStackPage>
        <SheetStackPage id="format" title="Format" backLabel="Back to filters">
          <OptionList options={['Standard', 'Modern', 'Commander', 'Legacy']} />
        </SheetStackPage>
      </SheetStack>
    </div>
  );
}

const meta = {
  title: 'Components/UI/SheetStack',
  component: SheetStack,
  parameters: {
    layout: 'centered',
    controls: { disable: true },
    viewport: { defaultViewport: 'mobile1' },
  },
  args: { children: null },
  render: () => <Demo />,
} satisfies Meta<typeof SheetStack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Pointer and keyboard navigate the stack: focus moves to Back, returns to the opener, Escape backs out. */
export const Navigates: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Pointer: a row opens its page, focus moves to Back, and the root rows leave the a11y tree.
    const rarityRow = canvas.getByRole('button', { name: /Rarity/ });
    await userEvent.click(rarityRow);
    const back = canvas.getByRole('button', { name: 'Back to filters' });
    await waitFor(() => expect(back).toHaveFocus());
    await expect(canvas.queryByRole('button', { name: /Format/ })).toBeNull();

    // Escape backs out one level; focus returns to the row that opened the page.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.getByRole('button', { name: /Rarity/ })).toHaveFocus());

    // Keyboard: Enter on a row opens its page just like a click.
    const formatRow = canvas.getByRole('button', { name: /Format/ });
    formatRow.focus();
    await userEvent.keyboard('{Enter}');
    const backFromFormat = canvas.getByRole('button', { name: 'Back to filters' });
    await waitFor(() => expect(backFromFormat).toHaveFocus());

    // The Back button returns to the root and restores focus to its own opener.
    await userEvent.click(backFromFormat);
    await waitFor(() => expect(canvas.getByRole('button', { name: /Format/ })).toHaveFocus());
  },
};
