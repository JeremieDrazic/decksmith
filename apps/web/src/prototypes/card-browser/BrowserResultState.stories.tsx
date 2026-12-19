import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { BrowserCompositionFixture } from './browser-composition-fixture';
import { BrowserResultState } from './BrowserResultState';

const meta = {
  title: 'Screens/Card browser/Compositions/BrowserResultState',
  render: () => (
    <BrowserCompositionFixture>
      {(model) => <BrowserResultState model={model} />}
    </BrowserCompositionFixture>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: 'Consulter Arcane Signet' })
    ).toBeInTheDocument();
  },
};
export const Error: Story = {
  render: () => (
    <BrowserCompositionFixture state="error">
      {(model) => <BrowserResultState model={model} />}
    </BrowserCompositionFixture>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toBeInTheDocument();
    const retry = canvas.getByRole('button', { name: 'Réessayer' });
    retry.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
  },
};
export const Loading: Story = {
  render: () => (
    <BrowserCompositionFixture state="loading">
      {(model) => <BrowserResultState model={model} />}
    </BrowserCompositionFixture>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('region')).toHaveAttribute('aria-busy', 'true');
  },
};

export const Empty: Story = {
  render: () => (
    <BrowserCompositionFixture state="empty">
      {(model) => <BrowserResultState model={model} />}
    </BrowserCompositionFixture>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Aucune carte trouvée' })).toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole('button', { name: 'Effacer la recherche et les filtres' })
    );
    await expect(
      canvas.queryByRole('heading', { name: 'Aucune carte trouvée' })
    ).not.toBeInTheDocument();
  },
};
