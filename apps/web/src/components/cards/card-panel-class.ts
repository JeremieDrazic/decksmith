/**
 * The shared surface-panel base for a card result: the rounded surface, its stacking
 * context (`relative isolate`) that hosts the decorative aura behind it ({@link CARD_AURA_CLASS}),
 * and `min-w-0` so long names truncate instead of stretching the cell. The gallery tile, the
 * mobile list row and their loading skeleton all build on it — a single constant so the panel
 * identity cannot drift between the three (layout-specific padding/flex stays local).
 */
export const CARD_PANEL_CLASS = 'relative isolate min-w-0 rounded-surface bg-surface';
