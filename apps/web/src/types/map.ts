export type { MapStyleKey } from '@/lib/mapbox';

export interface MapViewState {
  longitude: number;
  latitude: number;
  zoom: number;
  pitch?: number;
  bearing?: number;
}

export interface ParcelFilter {
  village?: string;
  landType?: string;
  minArea?: number;
  maxArea?: number;
  ownershipType?: string;
  verified?: boolean;
}
