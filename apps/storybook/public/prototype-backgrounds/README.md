# Accepted decorative background assets

These provenance records and build inputs support the three static **Screens / Magic symbols**
variants reviewed with Jérémie. They are Storybook-only; production integration is separate.

- [Wide composition and exact prompts](./magic-chat-doodles-v4.md): the original black-on-white
  drawing used as a luminance mask for violet and gold.
- [Mana labels, cached masks and exact prompt](./magic-mana.md): the subject-label source and six
  generated alpha masks, tinted through existing tokens at runtime.
- [Implementation handoff](../../../docs/design/background-implementation.md): accepted values,
  stories, source ownership and remaining integration work.

Runtime artwork and masks are colocated in `apps/web/src/prototypes/arcane-background/assets/`;
relative CSS URLs allow Vite to bundle them under any hosting prefix.

The saturated segmentation source is a build input, never a displayed palette. Cached masks are
regenerated with `node scripts/bake-mana-masks.mjs` while Storybook is running. Runtime components
perform no image processing or animation. Older rejected assets are not included in this proposal.
