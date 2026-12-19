import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserFilterPanel } from './BrowserFilterPanel';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserFilterPanel',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => <BrowserFilterPanel model={model} />}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Filtres' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Filtres' });
    const blue = within(dialog).getByRole('button', { name: 'Bleu' });
    await userEvent.click(blue);
    await expect(blue).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(canvas.getByLabelText('Local criteria')).toHaveTextContent('"colors":["U"]');
  },
};
export const Mobile: Story = {
  ...Playground,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

export const InvalidRangeDismissal: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Filtres' });
    const wide = globalThis.matchMedia('(min-width: 768px)').matches;
    await userEvent.click(trigger);
    let dialog = await screen.findByRole('dialog', { name: 'Filtres' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Vert', exact: true }));
    for (const dismissal of ['keyboard', 'pointer']) {
      let panel = within(dialog);
      await userEvent.click(panel.getByRole('button', { name: 'Plus de critères' }));
      if (dismissal === 'pointer') {
        await userEvent.type(panel.getByRole('textbox', { name: 'Prix min. (€)' }), '0');
        await userEvent.type(panel.getByRole('textbox', { name: 'Prix max. (€)' }), '10');
        await userEvent.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        await waitFor(() => expect(trigger).toHaveFocus());
        await userEvent.click(trigger);
        dialog = await screen.findByRole('dialog', { name: 'Filtres' });
        panel = within(dialog);
        await userEvent.click(panel.getByRole('button', { name: 'Plus de critères' }));
      }
      const expectedCount = dialog.querySelector('[role=status]')?.textContent;
      if (!expectedCount) throw new Error('The filter result count must be visible.');
      const minimum = panel.getByRole('textbox', { name: 'Prix min. (€)' });
      const maximum = panel.getByRole('textbox', { name: 'Prix max. (€)' });
      await userEvent.clear(minimum);
      await userEvent.type(minimum, '20');
      await userEvent.clear(maximum);
      await userEvent.type(maximum, '5');
      await expect(panel.getByRole('alert')).toBeVisible();
      await expect(
        dialog.querySelector('[data-slot=drawer-footer] button:last-child')
      ).toBeDisabled();
      await (dismissal === 'keyboard'
        ? userEvent.keyboard('{Escape}')
        : userEvent.click(
            panel.getByRole('button', { name: wide ? 'Fermer les filtres' : 'Fermer', exact: true })
          ));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      await waitFor(() => expect(trigger).toHaveFocus());
      const state = canvas.getByLabelText('Local criteria');
      await expect(state).toHaveTextContent('"colors":["G"]');
      await expect(state).toHaveTextContent(
        dismissal === 'pointer' ? '"minimumPrice":"0"' : '"minimumPrice":""'
      );
      await expect(state).toHaveTextContent(
        dismissal === 'pointer' ? '"maximumPrice":"10"' : '"maximumPrice":""'
      );
      await userEvent.click(trigger);
      dialog = await screen.findByRole('dialog', { name: 'Filtres' });
      await expect(dialog.querySelector('[role=status]')).toHaveTextContent(expectedCount);
      await expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument();
    }
    await userEvent.keyboard('{Escape}');
  },
};
export const MobileInvalidRangeDismissal: Story = {
  ...InvalidRangeDismissal,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
