import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Drawer, DrawerContent, DrawerFooter, DrawerTitle } from '@decksmith/web-ui';

import '../../i18n';
import { CardFilterFooter } from './CardFilterFooter';

const meta = {
  title: 'Components/Cards/CardFilterFooter',
  component: CardFilterFooter,
  parameters: { layout: 'padded', controls: { disable: true } },
  args: { activeCount: 2, resultCount: 128, onReset: fn() },
  // The footer's confirm button is a drawer close, so it is shown in an open drawer.
  decorators: [
    (Story) => (
      <Drawer defaultOpen side="right">
        <DrawerContent closeLabel="Close" showCloseButton={false}>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerFooter variant="bar">
            <Story />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    ),
  ],
} satisfies Meta<typeof CardFilterFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** No active filter: nothing to reset, only the confirm button. */
export const NothingToReset: Story = {
  args: { activeCount: 0 },
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    await expect(within(dialog).queryByRole('button', { name: 'Reset' })).toBeNull();
    await expect(within(dialog).getByRole('button', { name: /128/ })).toBeInTheDocument();
  },
};

/**
 * Reset calls its handler and, once the owner has cleared the filters, leaves focus on the confirm
 * button: the Reset button is gone, and focus must not fall to the page.
 */
export const ResetKeepsFocus: Story = {
  render: function Render(args) {
    const [activeCount, setActiveCount] = useState(args.activeCount);
    return (
      <CardFilterFooter
        {...args}
        activeCount={activeCount}
        onReset={() => {
          args.onReset();
          setActiveCount(0);
        }}
      />
    );
  },
  play: async ({ args }) => {
    const dialog = await within(document.body).findByRole('dialog');
    const reset = within(dialog).getByRole('button', { name: 'Reset' });
    reset.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onReset).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(within(dialog).queryByRole('button', { name: 'Reset' })).toBeNull());
    await expect(within(dialog).getByRole('button', { name: /128/ })).toHaveFocus();
  },
};

/** The confirm button closes the drawer, by pointer. */
export const ConfirmCloses: Story = {
  play: async () => {
    const body = within(document.body);
    const dialog = await body.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: /128/ }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
  },
};
