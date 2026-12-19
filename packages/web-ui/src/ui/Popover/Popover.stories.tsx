import { useState } from 'react';
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
} from '../Drawer/Drawer';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { NavigationButton } from '../NavigationButton/NavigationButton';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from './Popover';

const meta = {
  title: 'Components/UI/Popover',
  component: PopoverContent,
  parameters: { layout: 'centered', controls: { disable: true } },
  args: {
    side: 'bottom',
    align: 'center',
    sideOffset: 8,
  },
  argTypes: {
    side: { control: 'select', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    sideOffset: { control: 'number' },
  },
} satisfies Meta<typeof PopoverContent>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Stories ─────────────────────────────────────────────────────────────────

export const Playground: Story = {
  parameters: { controls: { disable: false } },
  render: (args) => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Open popover</PopoverTrigger>
      <PopoverContent {...args}>
        <PopoverTitle>Card filters</PopoverTitle>
        <PopoverDescription>Narrow results by colour, rarity, or set.</PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Open popover' });
    await userEvent.click(trigger);
    const dialog = await within(document.body).findByRole('dialog');
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(getComputedStyle(dialog).borderTopWidth).toBe('0px');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Open popover</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Card filters</PopoverTitle>
        <PopoverDescription>Narrow results by colour, rarity, or set.</PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
};

export const WithForm: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Rename deck</PopoverTrigger>
      <PopoverContent className="w-80">
        <PopoverTitle>Rename deck</PopoverTitle>
        <PopoverDescription className="mb-3">Choose a new name for your deck.</PopoverDescription>
        <div className="flex flex-col gap-2">
          <Input placeholder="e.g. Atraxa Superfriends" aria-label="Deck name" />
          <div className="flex justify-end gap-2">
            <PopoverClose render={<Button variant="ghost" size="sm" />}>Cancel</PopoverClose>
            <Button size="sm">Save</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  ),
};

export const Sides: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div className="grid min-h-screen grid-cols-3 grid-rows-3 place-items-center p-8">
      {/* top — row 1, col 2 */}
      <div className="col-start-2 row-start-1">
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" size="sm" />}>top</PopoverTrigger>
          <PopoverContent side="top" align="center">
            <PopoverTitle>Appears on top</PopoverTitle>
            <PopoverDescription>
              The surface floats without an ornamental outline.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
      </div>
      {/* left — row 2, col 1 */}
      <div className="col-start-1 row-start-2">
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" size="sm" />}>left</PopoverTrigger>
          <PopoverContent side="left" align="center">
            <PopoverTitle>Appears on left</PopoverTitle>
            <PopoverDescription>
              The surface floats without an ornamental outline.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
      </div>
      {/* right — row 2, col 3 */}
      <div className="col-start-3 row-start-2">
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" size="sm" />}>right</PopoverTrigger>
          <PopoverContent side="right" align="center">
            <PopoverTitle>Appears on right</PopoverTitle>
            <PopoverDescription>
              The surface floats without an ornamental outline.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
      </div>
      {/* bottom — row 3, col 2 */}
      <div className="col-start-2 row-start-3">
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" size="sm" />}>bottom</PopoverTrigger>
          <PopoverContent side="bottom" align="center">
            <PopoverTitle>Appears on bottom</PopoverTitle>
            <PopoverDescription>
              The surface floats without an ornamental outline.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  ),
};

export const WithClose: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Share deck</PopoverTrigger>
      <PopoverContent>
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <PopoverTitle>Share link</PopoverTitle>
            <PopoverDescription>Anyone with this link can view your deck.</PopoverDescription>
          </div>
          <PopoverClose render={<NavigationButton variant="close" size="sm" />} />
        </div>
        <div className="flex gap-2">
          <Input
            readOnly
            value="https://decksmith.app/d/atraxa-sf"
            aria-label="Share URL"
            className="flex-1 text-xs"
          />
          <Button size="sm">Copy</Button>
        </div>
      </PopoverContent>
    </Popover>
  ),
};

export const InsideDrawer: Story = {
  render: function NestedDrawerPopover() {
    const [applied, setApplied] = useState(false);
    return (
      <Drawer side="right">
        <DrawerTrigger render={<Button />}>Open settings drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Deck settings</DrawerTitle>
          <DrawerDescription>Choose a nested setting without closing this panel.</DrawerDescription>
          <Popover>
            <PopoverTrigger render={<Button variant="secondary" />}>Nested choices</PopoverTrigger>
            <PopoverContent>
              <PopoverTitle>Choose a setting</PopoverTitle>
              <PopoverClose render={<Button onClick={() => setApplied(true)} />}>
                Apply setting
              </PopoverClose>
            </PopoverContent>
          </Popover>
          {applied ? <p role="status">Setting applied</p> : null}
        </DrawerContent>
      </Drawer>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);
    const outerTrigger = canvas.getByRole('button', { name: 'Open settings drawer' });
    await userEvent.click(outerTrigger);
    const drawer = await page.findByRole('dialog', { name: 'Deck settings' });
    const trigger = within(drawer).getByRole('button', { name: 'Nested choices' });
    await userEvent.click(trigger);
    const popover = await page.findByRole('dialog', { name: 'Choose a setting' });
    const action = within(popover).getByRole('button', { name: 'Apply setting' });
    await waitFor(async () => {
      const rect = action.getBoundingClientRect();
      const target = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      await expect(target !== null && action.contains(target)).toBe(true);
    });
    await userEvent.click(action);
    await expect(within(drawer).getByRole('status')).toHaveTextContent('Setting applied');
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(trigger);
    await page.findByRole('dialog', { name: 'Choose a setting' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(drawer).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(outerTrigger).toHaveFocus());
  },
};
