/**
 * CardPrint schema - represents a specific edition/variant of a card.
 *
 * While Card represents the rules identity, CardPrint represents:
 * - Which set it's from (Alpha, M10, etc.)
 * - Which artwork it has
 * - Current market prices
 * - Language variant
 *
 * Example: "Lightning Bolt from Alpha" and "Lightning Bolt from M10"
 * are different CardPrints of the same Card (same Oracle ID).
 *
 * @example
 * import { CardPrintResponseSchema, type CardPrint } from '@decksmith/schema/card/card-print';
 */

import { z } from 'zod';

import { DateTimeSchema, UuidSchema } from '../primitives/common.js';
import { RaritySchema } from '../primitives/enums.js';

import { CardResponseSchema } from './card.js';
import { PricesSchema } from './prices.js';

// =============================================================================
// IMAGE URIS
// =============================================================================

/**
 * Image URIs schema.
 *
 * Scryfall provides multiple image sizes for different use cases.
 */
export const ImageUrisSchema = z.object({
  /** Small thumbnail (146x204) - for lists */
  small: z.url(),

  /** Normal size (488x680) - for detail views */
  normal: z.url(),

  /** Large size (672x936) - for high-res display */
  large: z.url(),

  /** Full PNG (745x1040) - for printing */
  png: z.url(),

  /** Art crop - just the artwork, no frame */
  artCrop: z.url(),

  /** Border crop - full card, tight crop */
  borderCrop: z.url(),
});
export type ImageUris = z.infer<typeof ImageUrisSchema>;

/**
 * Per-face image set for a print.
 *
 * A print always has a `front`; two-sided layouts (transform, modal_dfc,
 * double_faced_token, reversible_card, battle) also carry a `back`. Single-image
 * layouts (normal, split, flip, adventure) omit `back`.
 */
export const CardImagesSchema = z.object({
  /** Front face images (always present) */
  front: ImageUrisSchema,

  /** Back face images — only for two-sided layouts */
  back: ImageUrisSchema.optional(),
});
export type CardImages = z.infer<typeof CardImagesSchema>;

// =============================================================================
// CARD PRINT SCHEMAS
// =============================================================================

/**
 * CardPrint response schema - what the API returns.
 *
 * Includes all edition-specific data: set, artwork, prices, language.
 */
export const CardPrintResponseSchema = z.object({
  /** Unique ID for this print */
  id: UuidSchema,

  /** Scryfall card ID (unique per print) */
  scryfallId: UuidSchema,

  /** Oracle ID - links to Card */
  oracleId: UuidSchema,

  /** Set code (e.g., "LEA" for Limited Edition Alpha) */
  setCode: z.string().min(2).max(6),

  /** Human-readable set name (e.g., "Limited Edition Alpha"). Null until backfilled. */
  setName: z.string().nullable(),

  /** Collector number within set (e.g., "162") */
  collectorNumber: z.string(),

  /** Illustration ID - unique per artwork */
  illustrationId: UuidSchema.nullable(),

  /** Per-face image URLs (front always, back for two-sided layouts) */
  imageUris: CardImagesSchema.nullable(),

  /** Card rarity in this set */
  rarity: RaritySchema,

  /** Available finishes for this print (e.g., ["nonfoil", "foil", "etched"]) */
  finishes: z.array(z.string()),

  /** null until synced; [] means known metadata without a special treatment. */
  promoTypes: z.array(z.string()).nullable(),

  /** Current market prices */
  prices: PricesSchema,

  /** When prices were last updated */
  pricesUpdatedAt: DateTimeSchema.nullable(),

  /** This printing's release date. Null until backfilled, or when Scryfall omits it. */
  releasedAt: DateTimeSchema.nullable(),

  /** Language code (e.g., "en", "fr", "es") */
  language: z.string().length(2),

  /** Localized card name (null = use English) */
  localizedName: z.string().nullable(),

  /** Localized type line (null = use English) */
  localizedType: z.string().nullable(),

  /** Localized oracle text (null = use English) */
  localizedText: z.string().nullable(),

  /** When this print was first synced */
  createdAt: DateTimeSchema,

  /** When this print was last updated */
  updatedAt: DateTimeSchema,
});
export type CardPrint = z.infer<typeof CardPrintResponseSchema>;

/**
 * CardPrint summary schema - minimal data for lists.
 */
export const CardPrintSummarySchema = z.object({
  id: UuidSchema,
  oracleId: UuidSchema,
  setCode: z.string(),
  collectorNumber: z.string(),
  rarity: RaritySchema,
  language: z.string().length(2),
  /** Single image URL for display */
  imageUrl: z.url().nullable(),
  /** Non-foil price in user's preferred currency */
  price: z.string().nullable(),
});
export type CardPrintSummary = z.infer<typeof CardPrintSummarySchema>;

/**
 * Subset of Card fields embedded in CardPrint responses.
 *
 * Picks only the fields needed when displaying a CardPrint with its parent Card.
 */
export const CardEmbedSchema = CardResponseSchema.pick({
  name: true,
  manaCost: true,
  typeLine: true,
  oracleText: true,
  cmc: true,
  faces: true,
});
export type CardEmbed = z.infer<typeof CardEmbedSchema>;

/**
 * CardPrint with full Card data - for detail views.
 *
 * Combines CardPrint with its parent Card data.
 */
export const CardPrintWithCardSchema = CardPrintResponseSchema.extend({
  /** Parent card data */
  card: CardEmbedSchema,
});
export type CardPrintWithCard = z.infer<typeof CardPrintWithCardSchema>;

/**
 * CardPrint selection for deck building.
 *
 * When adding a card to a deck, the user selects a specific print.
 */
export const CardPrintSelectionSchema = z.object({
  /** The print to use */
  cardPrintId: UuidSchema,

  /** Optional: quantity (defaults to 1) */
  quantity: z.number().int().positive().default(1),
});
export type CardPrintSelection = z.infer<typeof CardPrintSelectionSchema>;

/**
 * Card detail with all its prints — the `GET /api/v1/cards/:oracleId` response.
 *
 * The full oracle card (rules identity, faces, legalities) plus every printing
 * (sets, artwork, prices). Lives here rather than in `card.ts` because that would
 * make `card.ts` import `card-print.ts`, which already imports `card.ts` — a cycle.
 */
export const CardWithPrintsSchema = CardResponseSchema.extend({
  /** Every printing of this card. */
  prints: z.array(CardPrintResponseSchema),
});
export type CardWithPrints = z.infer<typeof CardWithPrintsSchema>;

/**
 * Sort order for a card's prints (`GET /api/v1/cards/:oracleId/prints`).
 *
 * - date: newest printing first (by release date)
 * - name: alphabetical by set name
 *
 * `price` is intentionally absent until pricing lands (Phase 8).
 */
export const CardPrintSortSchema = z.enum(['date', 'name']);
export type CardPrintSort = z.infer<typeof CardPrintSortSchema>;

/** Query params for `GET /api/v1/cards/:oracleId/prints`. */
export const CardPrintsQuerySchema = z.object({
  sort: CardPrintSortSchema.default('date'),
});
export type CardPrintsQuery = z.infer<typeof CardPrintsQuerySchema>;
