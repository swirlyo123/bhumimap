import { LAND_TYPE_COLORS } from '@bhumimap/shared';

export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? '';
export const MAP_STYLE = process.env.NEXT_PUBLIC_MAP_STYLE ?? 'mapbox://styles/mapbox/dark-v11';

export const MAP_STYLES = {
  dark: 'mapbox://styles/mapbox/dark-v11',
  satellite: 'mapbox://styles/mapbox/satellite-streets-v12',
  streets: 'mapbox://styles/mapbox/streets-v12',
  terrain: 'mapbox://styles/mapbox/outdoors-v12',
} as const;

export type MapStyleKey = keyof typeof MAP_STYLES;

export function getLandTypeColor(landType: string | null | undefined): string {
  if (!landType) return LAND_TYPE_COLORS['Unknown'] ?? '#78909C';
  return LAND_TYPE_COLORS[landType] ?? LAND_TYPE_COLORS['Unknown'] ?? '#78909C';
}

export const PARCEL_LAYER_PAINT = {
  'fill-color': [
    'match',
    ['get', 'land_type'],
    'Agricultural', LAND_TYPE_COLORS['Agricultural'],
    'Residential', LAND_TYPE_COLORS['Residential'],
    'Commercial', LAND_TYPE_COLORS['Commercial'],
    'Government', LAND_TYPE_COLORS['Government'],
    'Industrial', LAND_TYPE_COLORS['Industrial'],
    LAND_TYPE_COLORS['Unknown'],
  ],
  'fill-opacity': 0.4,
} as const;

export const PARCEL_OUTLINE_PAINT = {
  'line-color': [
    'match',
    ['get', 'land_type'],
    'Agricultural', LAND_TYPE_COLORS['Agricultural'],
    'Residential', LAND_TYPE_COLORS['Residential'],
    'Commercial', LAND_TYPE_COLORS['Commercial'],
    'Government', LAND_TYPE_COLORS['Government'],
    'Industrial', LAND_TYPE_COLORS['Industrial'],
    LAND_TYPE_COLORS['Unknown'],
  ],
  'line-width': ['case', ['boolean', ['feature-state', 'selected'], false], 3, 1],
  'line-opacity': 0.8,
} as const;
