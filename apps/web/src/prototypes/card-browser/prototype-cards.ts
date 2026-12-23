import { z } from 'zod';

import { CardResponseSchema, CardSearchResultSchema } from '@decksmith/schema/card/card';
import { CardPrintResponseSchema, CardPrintSummarySchema } from '@decksmith/schema/card/card-print';

import cards from './cards.json';
import type { PrototypeCard } from './card-browser.types';

const fixtureSchema = CardSearchResultSchema.omit({ imageUrl: true, print: true })
  .extend({ imageUrl: z.string().startsWith('/prototype-cards/').nullable() })
  .extend(
    CardResponseSchema.pick({
      oracleText: true,
      legalities: true,
      colorIdentity: true,
      power: true,
      toughness: true,
      loyalty: true,
      defense: true,
    }).shape
  )
  .extend(
    CardPrintSummarySchema.pick({ rarity: true, setCode: true, collectorNumber: true, price: true })
      .shape
  )
  .extend(CardPrintResponseSchema.pick({ setName: true, finishes: true }).shape)
  .extend({
    otherPrints: z
      .array(
        CardPrintSummarySchema.pick({ setCode: true, collectorNumber: true, price: true }).extend({
          setName: z.string(),
          artist: z.string(),
          imageUrl: z.string().startsWith('/prototype-cards/').nullable(),
        })
      )
      .default([]),
    rulings: z
      .array(z.object({ date: z.iso.date(), key: z.literal('cultivateRuling'), source: z.url() }))
      .optional(),
    owned: z.number().int().nonnegative(),
    proxies: z.number().int().nonnegative(),
    artUrl: z.string().startsWith('/prototype-cards/').nullable(),
    artist: z.string(),
    decks: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        quantity: z.number().int().positive(),
        artUrl: z.string().startsWith('/prototype-cards/').nullable(),
      })
    ),
  });

// Print metadata and ownership are a prototype projection, not the search endpoint's DTO.
export const prototypeCards: PrototypeCard[] = z.array(fixtureSchema).parse(cards);
