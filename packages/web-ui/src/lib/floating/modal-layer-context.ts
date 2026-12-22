import { createContext } from 'react';

/** Marks descendants whose portalled floating controls must share the enclosing modal layer. */
export const ModalLayerContext = createContext(false);
