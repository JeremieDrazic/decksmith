import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Checkbox } from '../Checkbox/Checkbox';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { SheetStack, SheetStackPage, SheetStackRoot } from '../SheetStack/SheetStack';
import { SheetStackRow } from '../SheetStack/SheetStackRow';
import { X } from 'lucide-react';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from './Drawer';
import type { DrawerSide } from './types';

const meta = {
  title: 'Components/UI/Drawer',
  component: DrawerContent,
  parameters: { layout: 'centered', controls: { disable: true } },
} satisfies Meta<typeof DrawerContent>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Stories ──────────────────────────────────────────────────────────────────

export const Playground: Story = {
  parameters: { controls: { disable: false } },
  argTypes: {
    showCloseButton: { control: 'boolean' },
    closeIcon: { control: 'select', options: ['close', 'directional'] },
  },
  args: {
    showCloseButton: true,
    closeIcon: 'close',
  },
  render: function Playground(args) {
    const [side, setSide] = useState<DrawerSide>('right');

    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-2">
          {(['top', 'right', 'bottom', 'left'] as const).map((s) => (
            <Button
              key={s}
              variant={side === s ? 'primary' : 'secondary'}
              onClick={() => setSide(s)}
            >
              {s}
            </Button>
          ))}
        </div>
        <Drawer side={side}>
          <DrawerTrigger render={<Button variant="secondary" />}>Open drawer</DrawerTrigger>
          <DrawerContent {...args}>
            <DrawerTitle>Drawer</DrawerTitle>
            <DrawerDescription>
              A panel that slides in from the {side} edge. Swipe to dismiss.
            </DrawerDescription>
            <DrawerFooter>
              <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
              <Button>Confirm</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    );
  },
};

/** One trigger per edge — verifies alignment, border, radius, and slide direction. */
export const Sides: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(['right', 'left', 'bottom', 'top'] as const).map((side) => (
        <Drawer key={side} side={side}>
          <DrawerTrigger render={<Button variant="secondary" />}>Open {side}</DrawerTrigger>
          <DrawerContent>
            <DrawerTitle>{side.charAt(0).toUpperCase() + side.slice(1)} drawer</DrawerTitle>
            <DrawerDescription>
              Slides in from the {side}. Swipe or press Escape to dismiss.
            </DrawerDescription>
            <DrawerFooter>
              <DrawerClose render={<Button variant="ghost" />}>Close</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
};

/**
 * Directional close icon — chevron points toward the exit edge.
 * left → ← (back),  right → → (forward),  top/bottom → X (fallback).
 * The tooltip and aria-label always read "Close" regardless of the icon.
 */
export const DirectionalClose: Story = {
  render: () => (
    <div className="flex gap-3">
      {(['left', 'right'] as const).map((side) => (
        <Drawer key={side} side={side}>
          <DrawerTrigger render={<Button variant="secondary" />}>Open {side}</DrawerTrigger>
          <DrawerContent closeIcon="directional">
            <DrawerTitle>{side === 'left' ? '← Left' : 'Right →'} drawer</DrawerTitle>
            <DrawerDescription>
              Close button shows a directional chevron ({side === 'left' ? '←' : '→'}) pointing
              toward the exit edge. Tooltip + screen reader still say "Close".
            </DrawerDescription>
            <DrawerFooter>
              <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
};

/**
 * Controlled by external state — no `DrawerTrigger`.
 * The drawer is driven by `open`/`onOpenChange` from a parent component.
 * `showCloseButton={false}` — the footer cancel button is the only dismiss action.
 */
export const Controlled: Story = {
  render: function Controlled() {
    const [open, setOpen] = useState(false);

    return (
      <div className="flex flex-col items-center gap-4">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Open (controlled)
        </Button>
        <Drawer side="right" open={open} onOpenChange={setOpen}>
          <DrawerContent showCloseButton={false}>
            <DrawerTitle>Add card to deck</DrawerTitle>
            <DrawerDescription>
              Select a quantity and condition before adding to your deck.
            </DrawerDescription>
            <DrawerFooter>
              <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
              <Button onClick={() => setOpen(false)}>Add to deck</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    );
  },
};

/**
 * Bottom sheet with snap points — opens at 40 % height, drag up to expand to full.
 * Drag down past the first snap point to dismiss. Demonstrates Base UI snap-point support.
 */
export const BottomSheet: Story = {
  render: () => (
    <Drawer side="bottom" snapPoints={[0.4, 1]}>
      <DrawerTrigger render={<Button variant="secondary" />}>Open bottom sheet</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Add to collection</DrawerTitle>
        <DrawerDescription>
          Drag up to expand, drag down to dismiss. Two snap points: 40 % and full height.
        </DrawerDescription>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {['NM', 'LP', 'MP', 'HP', 'DMG'].map((condition) => (
            <Button key={condition} variant="secondary">
              {condition}
            </Button>
          ))}
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
          <Button>Add card</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

/**
 * Enough content to scroll inside the panel — verifies that `overflow-y-auto`
 * keeps the drawer within the viewport without the page scrolling behind it.
 */
export const LongContent: Story = {
  render: () => (
    <Drawer side="right">
      <DrawerTrigger render={<Button variant="secondary" />}>Open long drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Deck rules</DrawerTitle>
        <DrawerDescription>
          Please read all format rules before submitting your deck.
        </DrawerDescription>
        <div className="mt-4 space-y-3 text-sm text-text-muted">
          {Array.from({ length: 20 }, (_, i) => (
            <p key={i}>
              Rule {i + 1}: Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
              tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis
              nostrud exercitation ullamco laboris.
            </p>
          ))}
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
          <Button>Accept &amp; continue</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

export const LongForm: Story = {
  render: () => (
    <Drawer side="bottom">
      <DrawerTrigger render={<Button />}>Edit preferences</DrawerTrigger>
      <DrawerContent closeLabel="Dismiss preferences">
        <DrawerTitle>Preferences</DrawerTitle>
        <DrawerBody>
          {Array.from({ length: 40 }, (_, index) => (
            <label key={index} className="flex min-h-11 items-center gap-2">
              <Checkbox /> Option {index + 1}
              {/* Visually hidden text is absolutely positioned: it must scroll with the body. */}
              <span className="sr-only">, applies to every deck</span>
            </label>
          ))}
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Edit preferences' });
    await userEvent.click(trigger);
    const dialog = await within(document.body).findByRole('dialog', { name: 'Preferences' });
    const panel = within(dialog);
    const grip = panel.getByRole('button', { name: 'Dismiss preferences' });
    const last = panel.getByRole('checkbox', { name: /^Option 40/ });
    const done = panel.getByRole('button', { name: 'Done' });
    last.focus();
    await waitFor(async () => {
      await expect(last.getBoundingClientRect().bottom).toBeLessThan(
        done.getBoundingClientRect().top
      );
      await expect(grip.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        dialog.getBoundingClientRect().top
      );
    });
    // One scrollbar: the body scrolls, the panel around it never does, even with absolutely
    // positioned (sr-only) text far down the list.
    const content = dialog.closest('[data-slot="drawer-content"]') ?? dialog;
    await expect(content.scrollHeight).toBeLessThanOrEqual(content.clientHeight);
    await userEvent.click(grip);
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};

/** A scrolling panel framed by bars, the filter panel's shape: the header and footer stay compact. */
function BarsExample({ side }: { side: DrawerSide }) {
  return (
    <Drawer side={side}>
      <DrawerTrigger render={<Button />}>Open filters</DrawerTrigger>
      <DrawerContent closeLabel="Dismiss filters" showCloseButton={false}>
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
          {side === 'bottom' ? null : (
            <DrawerClose
              render={<IconButton icon={<X />} aria-label="Close filters" size="sm" />}
            />
          )}
        </DrawerHeader>
        <DrawerBody>
          {Array.from({ length: 30 }, (_, index) => (
            <label key={index} className="flex min-h-11 items-center gap-2">
              <Checkbox /> Option {index + 1}
            </label>
          ))}
        </DrawerBody>
        <DrawerFooter variant="bar">
          <DrawerClose render={<Button size="sm" />}>Show 120 cards</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/**
 * Compact bars: the header sits flush with the panel's top and the footer with its bottom, each
 * 8px above and below its content with a hairline toward the body; only the body scrolls.
 */
export const WithBars: Story = {
  render: () => <BarsExample side="right" />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open filters' }));
    const dialog = await within(document.body).findByRole('dialog', { name: 'Filters' });
    const content = dialog.closest('[data-slot="drawer-content"]') ?? dialog;
    const header = content.querySelector('[data-slot="drawer-header"]');
    const footer = content.querySelector('[data-slot="drawer-footer"]');
    if (!header || !footer) throw new Error('Missing drawer bars');
    await waitFor(async () => {
      const panel = content.getBoundingClientRect();
      await expect(header.getBoundingClientRect().top).toBe(panel.top);
      await expect(footer.getBoundingClientRect().bottom).toBe(panel.bottom);
    });
    // A 32px control + 8px above and below + the 1px hairline.
    await expect(header.getBoundingClientRect().height).toBe(49);
    await expect(footer.getBoundingClientRect().height).toBe(49);
    await expect(content.scrollHeight).toBeLessThanOrEqual(content.clientHeight);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  },
};

/** The same bars in a phone bottom sheet: the header sits under the grip, with no gap of its own. */
export const WithBarsMobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <BarsExample side="bottom" />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open filters' }));
    const dialog = await within(document.body).findByRole('dialog', { name: 'Filters' });
    const panel = within(dialog);
    const grip = panel.getByRole('button', { name: 'Dismiss filters' });
    const title = panel.getByText('Filters');
    await waitFor(async () => {
      await expect(
        title.getBoundingClientRect().top - grip.getBoundingClientRect().bottom
      ).toBeLessThanOrEqual(8);
    });
    await userEvent.click(grip);
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  },
};

/**
 * A SheetStack sub-page in a phone sheet: its breadcrumb header takes the drawer header's place as
 * the same bar — flush under the grip, full width, a hairline under it — and nothing clips the Back
 * button's focus ring (the body clips nothing while the sub-page's list scrolls in its own well).
 */
export const WithBarsSubPage: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => (
    <Drawer side="bottom">
      <DrawerTrigger render={<Button />}>Open filters</DrawerTrigger>
      <DrawerContent closeLabel="Dismiss filters">
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <SheetStack rootTitle="Filters">
            <SheetStackRoot>
              <SheetStackRow label="Keyword" placeholder="Any keyword" pageId="keyword" />
              <SheetStackPage id="keyword" title="Keyword" backLabel="Back to filters">
                {Array.from({ length: 30 }, (_, index) => (
                  <label key={index} className="flex min-h-11 items-center gap-2">
                    <Checkbox /> Keyword {index + 1}
                  </label>
                ))}
              </SheetStackPage>
            </SheetStackRoot>
          </SheetStack>
        </DrawerBody>
        <DrawerFooter variant="bar">
          <DrawerClose render={<Button size="sm" />}>Show 120 cards</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open filters' }));
    const dialog = await within(document.body).findByRole('dialog', { name: 'Filters' });
    const panel = within(dialog);
    await userEvent.click(panel.getByRole('button', { name: /Keyword/ }));
    const back = panel.getByRole('button', { name: 'Back to filters' });
    await waitFor(() => expect(back).toHaveFocus());
    const content = dialog.closest('[data-slot="drawer-content"]') ?? dialog;
    const header = content.querySelector('[data-sheet-stack-header]');
    const body = content.querySelector('[data-slot="drawer-body"]');
    if (!header || !body) throw new Error('Missing sub-page header or body');
    const grip = panel.getByRole('button', { name: 'Dismiss filters' });
    await waitFor(async () => {
      // Under the grip at the same 8px as the drawer header, as wide as the panel.
      await expect(header.getBoundingClientRect().top - grip.getBoundingClientRect().bottom).toBe(
        8
      );
      await expect(header.getBoundingClientRect().width).toBe(content.clientWidth);
    });
    await expect(getComputedStyle(header).borderBottomWidth).toBe('1px');
    // Nothing clips the Back button's ring: it sits inside the body's box, past its padding edge.
    const ring = 4;
    await expect(back.getBoundingClientRect().left - ring).toBeGreaterThanOrEqual(
      body.getBoundingClientRect().left
    );
    await expect(content.scrollHeight).toBeLessThanOrEqual(content.clientHeight);
  },
};
