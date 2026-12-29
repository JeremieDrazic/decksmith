import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../Button/Button';
import { SheetStack, SheetStackPage, SheetStackRoot } from './SheetStack';
import { SheetStackRow } from './SheetStackRow';

/** A sub-page's option list. */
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

/**
 * A sheet-sized frame with two rows over the root, each colocated with the page it opens — the page
 * portals out of the root, so declaring it next to its row still renders it once the root is hidden.
 */
function Demo() {
  return (
    <div className="w-80 rounded-surface border border-border-subtle bg-surface p-4">
      <SheetStack rootTitle="Filters">
        <SheetStackRoot>
          <div className="flex flex-col gap-2">
            <SheetStackRow label="Rarity" placeholder="Any" pageId="rarity" />
            <SheetStackPage id="rarity" title="Rarity" backLabel="Back to filters">
              <OptionList options={['Common', 'Uncommon', 'Rare', 'Mythic']} />
            </SheetStackPage>
            <SheetStackRow
              label="Format"
              placeholder="Any format"
              value="Standard"
              pageId="format"
            />
            <SheetStackPage id="format" title="Format" backLabel="Back to filters">
              <OptionList options={['Standard', 'Modern', 'Commander', 'Legacy']} />
            </SheetStackPage>
          </div>
        </SheetStackRoot>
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
    // The header names where we are, "Filters › Rarity", and stays pinned while the page scrolls.
    const crumbs = canvas.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(within(crumbs).getAllByRole('listitem').at(-1)).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(crumbs).toHaveTextContent('FiltersRarity');
    await expect(getComputedStyle(back.closest('.sticky') ?? back).position).toBe('sticky');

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
