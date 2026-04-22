'use client';
import { useEffect, useRef } from 'react';
import { Source, Layer, useMap } from 'react-map-gl/maplibre';
import type { FillLayer, LineLayer, SymbolLayer } from 'react-map-gl/maplibre';
import { TILE_URL } from '@/lib/maplibre';
import type { ParcelFilter } from '@/types/map';

interface Props {
  selectedId: string | null;
  filters: ParcelFilter;
  onCountChange: (n: number) => void;
}

// Color by registration_status (matches what the tile passes)
const STATUS_FILL_COLOR = [
  'match', ['get', 'registration_status'],
  'Registered',         '#3B82F6',
  'Unregistered',       '#6B7280',
  'Under Registration', '#F59E0B',
  'Disputed',           '#EF4444',
  'Government',         '#8B5CF6',
  '#6B7280',
] as const;

const fillLayer: FillLayer = {
  id: 'parcels-fill',
  type: 'fill',
  source: 'parcels',
  'source-layer': 'parcels',
  paint: {
    'fill-color': STATUS_FILL_COLOR as unknown as string,
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'selected'], false], 0.75,
      ['boolean', ['feature-state', 'hover'], false], 0.60,
      0.42,
    ] as unknown as number,
  },
};

const outlineLayer: LineLayer = {
  id: 'parcels-outline',
  type: 'line',
  source: 'parcels',
  'source-layer': 'parcels',
  paint: {
    'line-color': STATUS_FILL_COLOR as unknown as string,
    'line-width': [
      'case',
      ['boolean', ['feature-state', 'selected'], false], 3,
      ['boolean', ['feature-state', 'hover'], false], 2,
      1,
    ] as unknown as number,
    'line-opacity': 0.9,
  },
};

const labelLayer: SymbolLayer = {
  id: 'parcels-label',
  type: 'symbol',
  source: 'parcels',
  'source-layer': 'parcels',
  minzoom: 14,
  layout: {
    'text-field': ['get', 'survey_number'] as never,
    'text-size': 10,
    'text-font': ['Noto Sans Regular'],
    'text-max-width': 6,
    'text-anchor': 'center',
  },
  paint: {
    'text-color': '#F9FAFB',
    'text-halo-color': 'rgba(0,0,0,0.8)',
    'text-halo-width': 1.5,
    'text-opacity': 0.9,
  },
};

export function ParcelLayer({ selectedId, onCountChange }: Props) {
  const { current: map } = useMap();
  const prevSelectedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!map) return;
    if (prevSelectedRef.current) {
      try {
        map.setFeatureState(
          { source: 'parcels', sourceLayer: 'parcels', id: prevSelectedRef.current },
          { selected: false }
        );
      } catch {}
    }
    if (selectedId) {
      try {
        map.setFeatureState(
          { source: 'parcels', sourceLayer: 'parcels', id: selectedId },
          { selected: true }
        );
      } catch {}
    }
    prevSelectedRef.current = selectedId;
  }, [map, selectedId]);

  useEffect(() => {
    if (!map) return;
    const updateCount = () => {
      try {
        const bounds = map.getBounds();
        if (!bounds) return;
        const sw = map.project(bounds.getSouthWest());
        const ne = map.project(bounds.getNorthEast());
        const features = map.queryRenderedFeatures([[sw.x, ne.y], [ne.x, sw.y]], {
          layers: ['parcels-fill'],
        });
        onCountChange(new Set(features.map((f) => f.id)).size);
      } catch {}
    };
    map.on('idle', updateCount);
    return () => { map.off('idle', updateCount); };
  }, [map, onCountChange]);

  return (
    <Source
      id="parcels"
      type="vector"
      tiles={[TILE_URL]}
      minzoom={0}
      maxzoom={22}
      promoteId="id"
    >
      <Layer {...fillLayer} />
      <Layer {...outlineLayer} />
      <Layer {...labelLayer} />
    </Source>
  );
}
