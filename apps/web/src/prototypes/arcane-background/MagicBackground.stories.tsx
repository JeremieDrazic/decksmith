import { useState } from 'react';
import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  Button,
  Field,
  FieldGroup,
  FieldLabel,
  Heading,
  Input,
  Logo,
  Mark,
  Text,
} from '@decksmith/web-ui';

import { MagicBackground } from './MagicBackground';

function MagicPreview(props: ComponentProps<typeof MagicBackground>) {
  const [tone, setTone] = useState(props.tone ?? 'violet');
  return (
    <div className="relative isolate flex min-h-dvh flex-col items-center justify-center bg-bg px-5 pt-36 pb-20 md:py-20">
      <MagicBackground tone={tone} />
      <div
        role="group"
        aria-label="Background tone"
        className="absolute top-4 right-4 left-4 z-raised flex flex-wrap justify-end gap-2"
      >
        <Button
          size="lg"
          variant={tone === 'violet' ? 'primary' : 'secondary'}
          aria-pressed={tone === 'violet'}
          onClick={() => setTone('violet')}
        >
          Violet
        </Button>
        <Button
          size="lg"
          variant={tone === 'gold' ? 'primary' : 'secondary'}
          aria-pressed={tone === 'gold'}
          onClick={() => setTone('gold')}
        >
          Subtle gold
        </Button>
        <Button
          size="lg"
          variant={tone === 'mana' ? 'primary' : 'secondary'}
          aria-pressed={tone === 'mana'}
          onClick={() => setTone('mana')}
        >
          Mana colors
        </Button>
      </div>
      <div className="relative z-raised mb-8 flex flex-col items-center gap-3">
        <Mark size="lg" />
        <Logo variant="wordmark" size="lg" />
      </div>
      <main className="relative z-raised w-full max-w-sm rounded-surface border border-border bg-surface p-7 shadow-card md:p-8">
        <Text as="p" size="sm" tone="muted" className="mb-4 text-center">
          Your collection. Your decks. Your craft.
        </Text>
        <Heading as="h1" size="xl" weight="semibold">
          Sign in
        </Heading>
        <form className="mt-6" onSubmit={(event) => event.preventDefault()}>
          <FieldGroup>
            <Field>
              <FieldLabel>Email</FieldLabel>
              <Input type="email" autoComplete="email" placeholder="you@example.com" />
            </Field>
            <Field>
              <FieldLabel>Password</FieldLabel>
              <Input type="password" autoComplete="current-password" />
            </Field>
          </FieldGroup>
          <Button type="submit" className="mt-6 w-full">
            Sign in
          </Button>
        </form>
      </main>
    </div>
  );
}

const meta = {
  title: 'Screens/Magic symbols',
  component: MagicBackground,
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Illustrated chat wallpaper composed from the actual WhatsApp doodle reference and Magic/tabletop subjects. A single cached image forms a static decorative background. Local sign-in fixture only.',
      },
    },
  },
  args: { tone: 'violet' },
  render: (args) => <MagicPreview {...args} />,
} satisfies Meta<typeof MagicBackground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const background = canvasElement.querySelector('[data-slot="magic-background"]');
    if (!background) throw new Error('Missing Magic background');
    await expect(background).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(background).pointerEvents).toBe('none');
    const gold = canvas.getByRole('button', { name: 'Subtle gold' });
    await userEvent.click(gold);
    await expect(gold).toHaveAttribute('aria-pressed', 'true');
    await expect(background).toHaveAttribute('data-tone', 'gold');
    const violet = canvas.getByRole('button', { name: 'Violet' });
    violet.focus();
    await userEvent.keyboard('{Enter}');
    await expect(violet).toHaveAttribute('aria-pressed', 'true');
    await expect(gold).toHaveAttribute('aria-pressed', 'false');
    await expect(background).toHaveAttribute('data-tone', 'violet');
    await userEvent.keyboard(' ');
    await expect(background).toHaveAttribute('data-tone', 'violet');
    const mana = canvas.getByRole('button', { name: 'Mana colors' });
    await userEvent.click(mana);
    await expect(mana).toHaveAttribute('aria-pressed', 'true');
    await expect(violet).toHaveAttribute('aria-pressed', 'false');
    await expect(background).toHaveAttribute('data-tone', 'mana');
    violet.focus();
    await userEvent.keyboard('{Enter}');
    mana.focus();
    await userEvent.keyboard(' ');
    await expect(mana).toHaveAttribute('aria-pressed', 'true');
    await expect(background).toHaveAttribute('data-tone', 'mana');
    const email = canvas.getByRole('textbox', { name: 'Email' });
    await userEvent.click(email);
    await expect(email).toHaveFocus();
  },
};

export const Gold: Story = { args: { tone: 'gold' } };
export const Mana: Story = {
  args: { tone: 'mana' },
  play: async ({ canvasElement }) => {
    const background = canvasElement.querySelector('[data-slot="magic-background"]');
    if (!background) throw new Error('Missing Magic background');
    await expect(background.getAnimations({ subtree: true })).toHaveLength(0);
    const layers = [...background.querySelectorAll('[data-mana-layer]')];
    await expect(layers).toHaveLength(6);
    for (const layer of layers) {
      const style = getComputedStyle(layer);
      await expect(Number(style.opacity)).toBeLessThanOrEqual(0.16);
      const url = style.maskImage.match(/url\("([^"]+)"\)/)?.[1];
      if (!url) throw new Error('Missing mana mask');
      const image = new Image();
      image.src = url;
      await image.decode();
      await expect(image.naturalWidth).toBeGreaterThan(500);
    }
    await expect(new Set(layers.map((layer) => getComputedStyle(layer).color)).size).toBe(6);
  },
};
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const controls = canvas.getByRole('group', { name: 'Background tone' });
    const wordmark = canvas.getByText('Deck', { exact: true });
    await expect(controls.getBoundingClientRect().bottom).toBeLessThan(
      wordmark.getBoundingClientRect().top
    );
  },
};
export const MobileGold: Story = { ...Mobile, args: { tone: 'gold' } };
export const MobileMana: Story = { ...Mobile, args: { tone: 'mana' } };
export const Light: Story = { globals: { theme: 'light' } };
export const LightGold: Story = { ...Light, args: { tone: 'gold' } };
export const LightMana: Story = {
  ...Mana,
  globals: { theme: 'light' },
  play: async (context) => {
    await Mana.play?.(context);
    const root = document.documentElement;
    const white = context.canvasElement.querySelector('[data-mana-layer="white"]');
    const black = context.canvasElement.querySelector('[data-mana-layer="black"]');
    if (!white || !black) throw new Error('Missing white or black mana layer');
    await expect(root).not.toHaveClass('dark');
    await expect(getComputedStyle(white).opacity).toBe('0.16');
    await expect(getComputedStyle(black).opacity).toBe('0.06');
    await expect(getComputedStyle(black).color).toBe('rgb(22, 13, 34)');
    try {
      root.classList.add('dark');
      await expect(getComputedStyle(white).opacity).toBe('0.035');
      await expect(getComputedStyle(black).opacity).toBe('0.065');
      await expect(getComputedStyle(black).color).toBe('rgb(205, 184, 224)');
    } finally {
      root.classList.remove('dark');
    }
  },
};
export const MobileLightMana: Story = {
  ...LightMana,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

export const FieldOnly: Story = {
  render: (args) => (
    <div className="relative min-h-dvh bg-bg">
      <MagicBackground {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const background = canvasElement.querySelector('[data-slot="magic-background"]');
    if (!background) throw new Error('Missing Magic background');
    const animations = background.getAnimations({ subtree: true });
    await expect(animations).toHaveLength(0);
    await expect(background.querySelector('svg')).toBeNull();
    await expect(background.querySelectorAll('*').length).toBeLessThanOrEqual(5);
    const tile = background.querySelector('[data-doodle-layer]');
    if (!tile) throw new Error('Missing cached doodle texture');
    const style = getComputedStyle(tile);
    await expect(style.maskSize).toBe('100% 100%, 100% 100%, 1200px 525px');
    await expect(style.maskComposite).toContain('intersect');
    await expect(style.maskComposite).toContain('exclude');
    await expect(style.maskImage).toContain('radial-gradient');
    await expect(style.opacity).toBe('0.16');
    const url = style.maskImage.match(/url\("([^"]+)"\)/)?.[1];
    if (!url) throw new Error('Missing cached texture URL');
    const image = new Image();
    image.src = url;
    await image.decode();
    await expect(image.naturalWidth).toBeGreaterThan(500);
    await expect(image.naturalWidth / image.naturalHeight).toBeGreaterThan(2);
  },
};

export const Compare: Story = {
  render: () => (
    <div className="grid min-h-dvh grid-cols-1 md:grid-cols-3 bg-bg">
      {(['violet', 'gold', 'mana'] as const).map((tone) => (
        <section key={tone} aria-label={tone} className="relative isolate min-h-dvh">
          <MagicBackground tone={tone} />
          <div className="absolute inset-x-0 bottom-0 z-raised bg-bg/95 p-4">
            <Text as="p">
              {tone === 'mana' ? 'Mana colors' : tone === 'gold' ? 'Subtle gold' : 'Violet'}
            </Text>
          </div>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const layers = [...canvasElement.querySelectorAll('[data-doodle-layer]')];
    await expect(layers).toHaveLength(2);
    await expect(layers.map((layer) => getComputedStyle(layer).maskImage)).toEqual([
      getComputedStyle(layers[0] ?? canvasElement).maskImage,
      getComputedStyle(layers[0] ?? canvasElement).maskImage,
    ]);
  },
};
