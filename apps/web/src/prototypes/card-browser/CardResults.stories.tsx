import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { ComponentType } from 'react';
import { CardResults } from './CardResults';
import {
  useCardResultsModel,
  type ResultBindings,
} from './use-card-results-model/use-card-results-model';
import type { CardResultsProps } from './card-browser.types';
import { withCardPreview, cardFixture } from './CardDetail.stories';
import './card-results-loading.css';
/** Uses the real result projection and local atmosphere state for isolated representations. */
export function resultStory(Component: ComponentType<{ model: ResultBindings }>) {
  return function ResultPreview(props: CardResultsProps) {
    const model = useCardResultsModel(props);
    return <Component model={model} />;
  };
}
/** Opens the actual card action with both pointer and keyboard. */
export const resultInteractions: NonNullable<StoryObj<CardResultsProps>['play']> = async ({
  canvasElement,
  args,
}) => {
  const canvas = within(canvasElement);
  const open = canvas.getByRole('button', {
    name: args.view === 'table' ? cardFixture.name : 'View ' + cardFixture.name,
  });
  await userEvent.click(open);
  await expect(args.onSelect).toHaveBeenLastCalledWith(cardFixture);
  open.focus();
  await userEvent.keyboard('{Enter}');
  await expect(args.onSelect).toHaveBeenCalledTimes(2);
};
const meta = {
  title: 'Screens/Card browser/Compositions/Card results',
  component: CardResults,
  decorators: [withCardPreview],
  excludeStories: ['resultStory', 'resultInteractions'],
  args: {
    cards: [cardFixture],
    savedIds: new Set<string>(),
    toggleSaved: fn(),
    onSelect: fn(),
    view: 'gallery',
    auraStyle: 'panel',
    smokeStyle: 'incense',
    sort: 'name',
    descending: false,
    onSort: fn(),
  },
} satisfies Meta<typeof CardResults>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = { play: resultInteractions };
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement, args }) => {
    await expect(within(canvasElement).queryByRole('button')).not.toBeInTheDocument();
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
};
export const Empty: Story = { args: { cards: [] } };
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: resultInteractions,
};
