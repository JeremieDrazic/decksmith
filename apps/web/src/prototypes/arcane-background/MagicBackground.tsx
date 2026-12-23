import './MagicBackground.css';

type MagicBackgroundProps = {
  tone?: 'violet' | 'gold' | 'mana';
};

const MANA_LAYERS = [
  { name: 'neutral', color: 'text-text-faint', opacity: 'opacity-[0.16]' },
  { name: 'white', color: 'text-mtg-white', opacity: 'opacity-[0.035]' },
  { name: 'blue', color: 'text-mtg-blue', opacity: 'opacity-[0.12]' },
  { name: 'black', color: 'text-mtg-black-fg', opacity: 'opacity-[0.065]' },
  { name: 'red', color: 'text-mtg-red', opacity: 'opacity-[0.09]' },
  { name: 'green', color: 'text-mtg-green', opacity: 'opacity-[0.13]' },
];

/** Static illustrated chat wallpaper, with optional token-tinted mana accents. */
export function MagicBackground({ tone = 'violet' }: MagicBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="magic-background"
      data-tone={tone}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${tone === 'gold' ? 'text-brand' : 'text-text-faint'}`}
    >
      {tone === 'mana' ? (
        MANA_LAYERS.map(({ name, color, opacity }) => (
          <div
            key={name}
            data-mana-layer={name}
            className={`absolute inset-0 bg-current ${color} ${opacity}`}
          />
        ))
      ) : (
        <div data-doodle-layer="" className="absolute inset-0 bg-current" />
      )}
    </div>
  );
}
