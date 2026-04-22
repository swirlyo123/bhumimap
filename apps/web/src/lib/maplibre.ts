// Free dark map style — no API key needed
export const FREE_MAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

export const FREE_MAP_STYLES = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
  satellite: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json', // fallback
  voyager: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
} as const;

export type FreeMapStyleKey = keyof typeof FREE_MAP_STYLES;

// Color by registration status
export const REGISTRATION_COLORS: Record<string, string> = {
  Registered: '#3B82F6',          // blue
  Unregistered: '#6B7280',        // grey
  'Under Registration': '#F59E0B', // amber
  Disputed: '#EF4444',            // red
  Government: '#8B5CF6',          // purple
};

// Color by land type (for registered parcels)
export const LAND_TYPE_COLORS: Record<string, string> = {
  Agricultural: '#22C55E',
  Residential: '#3B82F6',
  Commercial: '#F97316',
  Industrial: '#A78BFA',
  Government: '#8B5CF6',
};

export function getStatusColor(status: string | null | undefined): string {
  return REGISTRATION_COLORS[status ?? 'Unregistered'] ?? '#6B7280';
}

export function getLandTypeColor(landType: string | null | undefined): string {
  if (!landType) return LAND_TYPE_COLORS['Unknown'] ?? '#78909C';
  return LAND_TYPE_COLORS[landType] ?? LAND_TYPE_COLORS['Unknown'] ?? '#78909C';
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';
export const TILE_URL = API_URL
  ? `${API_URL}/api/tiles/{z}/{x}/{y}.pbf`
  : '/api/tiles/{z}/{x}/{y}.pbf';
