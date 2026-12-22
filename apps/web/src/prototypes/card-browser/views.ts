import { LayoutGrid, Grid3x3, List, Table2 } from 'lucide-react';
export const VIEWS = [
  { value: 'gallery', icon: LayoutGrid },
  { value: 'compact', icon: Grid3x3 },
  { value: 'list', icon: List },
  { value: 'table', icon: Table2 },
] as const;
