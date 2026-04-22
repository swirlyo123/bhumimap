'use client';
import { useEffect, useRef, useState } from 'react';
import { useMap } from 'react-map-gl/maplibre';
import type { Map as MaplibreMap, MapMouseEvent, GeoJSONSource } from 'maplibre-gl';
import { X } from 'lucide-react';

interface Props {
  onExit: () => void;
}

function calculatePolygonArea(coords: [number, number][]): number {
  if (coords.length < 3) return 0;
  let area = 0;
  const n = coords.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const xi = (coords[i]![0] * Math.PI) / 180;
    const xj = (coords[j]![0] * Math.PI) / 180;
    const yi = (coords[i]![1] * Math.PI) / 180;
    const yj = (coords[j]![1] * Math.PI) / 180;
    area += (xj - xi) * (2 + Math.sin(yi) + Math.sin(yj));
  }
  const earthRadiusM = 6371000;
  return Math.abs((area * earthRadiusM * earthRadiusM) / 4) * 10.764;
}

export function DrawTool({ onExit }: Props) {
  const { current: map } = useMap();
  const pointsRef = useRef<[number, number][]>([]);
  const [area, setArea] = useState<number | null>(null);
  const [pointCount, setPointCount] = useState(0);

  useEffect(() => {
    if (!map) return;
    const m = map as unknown as MaplibreMap;

    const SOURCE_ID = 'draw-source';
    const FILL_LAYER = 'draw-fill';
    const LINE_LAYER = 'draw-line';
    const POINT_LAYER = 'draw-points';

    m.addSource(SOURCE_ID, {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });

    m.addLayer({ id: FILL_LAYER, type: 'fill', source: SOURCE_ID, paint: { 'fill-color': '#3B82F6', 'fill-opacity': 0.2 } });
    m.addLayer({ id: LINE_LAYER, type: 'line', source: SOURCE_ID, paint: { 'line-color': '#3B82F6', 'line-width': 2 } });
    m.addLayer({ id: POINT_LAYER, type: 'circle', source: SOURCE_ID, filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 5, 'circle-color': '#3B82F6' } });

    const updateGeoJSON = () => {
      const pts = pointsRef.current;
      const features = [];

      if (pts.length > 0) {
        pts.forEach((pt) => {
          features.push({ type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: pt }, properties: {} });
        });
      }

      if (pts.length >= 3) {
        features.push({
          type: 'Feature' as const,
          geometry: { type: 'Polygon' as const, coordinates: [[...pts, pts[0]!]] },
          properties: {},
        });
        setArea(calculatePolygonArea(pts));
      }

      (m.getSource(SOURCE_ID) as GeoJSONSource).setData({
        type: 'FeatureCollection',
        features,
      });
    };

    const onClick = (e: MapMouseEvent) => {
      pointsRef.current = [...pointsRef.current, [e.lngLat.lng, e.lngLat.lat]];
      setPointCount(pointsRef.current.length);
      updateGeoJSON();
    };

    const onDblClick = (e: MapMouseEvent) => {
      e.preventDefault();
      updateGeoJSON();
    };

    m.on('click', onClick);
    m.on('dblclick', onDblClick);

    return () => {
      m.off('click', onClick);
      m.off('dblclick', onDblClick);
      if (m.getLayer(FILL_LAYER)) m.removeLayer(FILL_LAYER);
      if (m.getLayer(LINE_LAYER)) m.removeLayer(LINE_LAYER);
      if (m.getLayer(POINT_LAYER)) m.removeLayer(POINT_LAYER);
      if (m.getSource(SOURCE_ID)) m.removeSource(SOURCE_ID);
    };
  }, [map]);

  const sqft = area ?? 0;
  const acres = (sqft / 43560).toFixed(3);
  const guntas = (sqft / 1089).toFixed(1);

  return (
    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20">
      <div className="glass rounded-xl border border-accent-primary/30 px-5 py-3 flex items-center gap-6 shadow-lg">
        <div className="text-xs text-text-muted">
          {pointCount === 0 && 'Click to place points. Double-click to finish.'}
          {pointCount > 0 && pointCount < 3 && `${pointCount} point${pointCount > 1 ? 's' : ''} placed. Need ${3 - pointCount} more.`}
          {pointCount >= 3 && 'Drawing active'}
        </div>
        {area !== null && (
          <div className="font-data text-sm text-white">
            <span className="text-accent-primary">{sqft.toFixed(0)}</span> sqft
            <span className="text-text-muted mx-2">·</span>
            <span className="text-accent-primary">{acres}</span> ac
            <span className="text-text-muted mx-2">·</span>
            <span className="text-accent-primary">{guntas}</span> guntas
          </div>
        )}
        <button
          onClick={onExit}
          className="flex items-center gap-1.5 text-xs text-accent-danger hover:text-red-400 transition-colors"
        >
          <X size={13} /> Exit
        </button>
      </div>
    </div>
  );
}
