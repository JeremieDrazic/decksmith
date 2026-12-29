import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { noop } from '@decksmith/utils';
import { Copy, Search, X } from 'lucide-react';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from './InputGroup';
import { Chip } from '../Chip/Chip';

const meta = {
  title: 'Components/UI/InputGroup',
  component: InputGroup,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput aria-label="Search cards" />
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea aria-label="Card notes" />
      </InputGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ['Search cards', 'Card notes']) {
      const input = canvas.getByRole('textbox', { name });
      await userEvent.click(input);
      await expect(getComputedStyle(input).getPropertyValue('--tw-ring-offset-width')).toBe('0px');
      await expect(getComputedStyle(input).borderTopWidth).toBe('0px');
      const group = input.closest('[data-slot=input-group]');
      if (!group) throw new globalThis.Error('Missing input group');
      await expect(getComputedStyle(group).getPropertyValue('--tw-ring-offset-width')).toBe('0px');
    }
  },
};

export const LeftAddon: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput placeholder="your-site.com" />
      </InputGroup>

      <InputGroup>
        <InputGroupAddon>€</InputGroupAddon>
        <InputGroupInput type="number" placeholder="0.00" />
      </InputGroup>

      <InputGroup>
        <InputGroupAddon>@</InputGroupAddon>
        <InputGroupInput placeholder="username" />
      </InputGroup>
    </div>
  ),
};

export const RightAddon: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-72">
      <InputGroup>
        <InputGroupInput placeholder="0.00" type="number" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput placeholder="your-site" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.com</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
};

export const WithButton: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <InputGroup>
        <InputGroupInput placeholder="Search cards…" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-sm" aria-label="Search">
            <Search aria-hidden={true} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput placeholder="Deck name" defaultValue="Atraxa Commander" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-sm" aria-label="Clear">
            <X aria-hidden={true} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
};

export const Combined: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput placeholder="your-site.com" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-sm" aria-label="Copy URL">
            <Copy aria-hidden={true} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput placeholder="Search cards…" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="sm">Go</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
};

export const WithTextarea: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <InputGroup>
        <InputGroupAddon align="block-start">Note</InputGroupAddon>
        <InputGroupTextarea placeholder="Add a note about this deck…" rows={3} />
      </InputGroup>
    </div>
  ),
};

export const ErrorState: Story = {
  render: () => (
    <div className="flex flex-col gap-2 w-80">
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput
          aria-label="Website URL"
          aria-invalid="true"
          aria-describedby="url-error"
          defaultValue="not a url"
        />
      </InputGroup>
      <p id="url-error" className="text-xs text-error-text">
        Please enter a valid URL.
      </p>
    </div>
  ),
};

export const Disabled: Story = {
  // disabled state is exempt from WCAG 1.4.3 contrast requirements
  parameters: { a11y: { disable: true } },
  render: () => (
    <InputGroup className="w-80">
      <InputGroupAddon>https://</InputGroupAddon>
      <InputGroupInput aria-label="Website URL" disabled defaultValue="locked-site.com" />
    </InputGroup>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      {(['sm', 'md', 'lg'] as const).map((controlSize) => (
        <InputGroup key={controlSize} controlSize={controlSize}>
          <InputGroupAddon>€</InputGroupAddon>
          <InputGroupInput aria-label={`Amount ${controlSize}`} />
        </InputGroup>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const [size, height] of [
      ['sm', 32],
      ['md', 36],
      ['lg', 44],
    ] as const) {
      const input = canvas.getByRole('textbox', { name: `Amount ${size}` });
      const group = input.closest('[data-slot=input-group]');
      if (!group) throw new globalThis.Error('Missing input group');
      const bounds = group.getBoundingClientRect();
      const innerBounds = input.getBoundingClientRect();
      await expect(bounds.height).toBe(height);
      await expect(innerBounds.top).toBeGreaterThanOrEqual(bounds.top);
      await expect(innerBounds.bottom).toBeLessThanOrEqual(bounds.bottom);
      await expect(getComputedStyle(input).fontSize).toBe(getComputedStyle(group).fontSize);
      const addon = group.querySelector('[data-slot=input-group-addon]');
      if (!addon) throw new globalThis.Error('Missing input group addon');
      await expect(getComputedStyle(addon).fontSize).toBe(getComputedStyle(group).fontSize);
    }
  },
};

/**
 * `growable`: a field that grows with its chips. One row of chips plus the input sits exactly at
 * the control height (32 / 36 / 44px); more chips wrap and grow it.
 */
export const Growable: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      {(['sm', 'md', 'lg'] as const).map((controlSize) => (
        <InputGroup key={controlSize} controlSize={controlSize} growable>
          <Chip tone="accent" size={controlSize} onRemove={noop} removeLabel="Remove Creature">
            Creature
          </Chip>
          <InputGroupInput controlSize={controlSize} aria-label={`Card type ${controlSize}`} />
        </InputGroup>
      ))}
      <InputGroup controlSize="sm" growable>
        {['Legendary', 'Creature', 'Artifact', 'Enchantment', 'Planeswalker'].map((term) => (
          <Chip key={term} tone="accent" size="sm" onRemove={noop} removeLabel={`Remove ${term}`}>
            {term}
          </Chip>
        ))}
        <InputGroupInput controlSize="sm" aria-label="Card type, many terms" />
      </InputGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const [size, height] of [
      ['sm', 32],
      ['md', 36],
      ['lg', 44],
    ] as const) {
      const group = canvas.getByRole('textbox', { name: `Card type ${size}` }).parentElement;
      await expect(group?.getBoundingClientRect().height).toBe(height);
    }
    // Many chips wrap: the field grows past its single-row height instead of overflowing.
    const many = canvas.getByRole('textbox', { name: 'Card type, many terms' }).parentElement;
    await expect(many?.getBoundingClientRect().height).toBeGreaterThan(32);
    await expect(many?.scrollWidth).toBeLessThanOrEqual(many?.clientWidth ?? 0);
  },
};
