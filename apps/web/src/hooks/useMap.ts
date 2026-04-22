'use client';
import { useRef, useCallback } from 'react';
import type { Map as MapboxMap } from 'mapbox-gl';

export function useMap() {
  const mapRef = useRef<MapboxMap | null>(null);

  const flyTo = useCallback(
    (lng: number, lat: number, zoom = 16) => {
      mapRef.current?.flyTo({ center: [lng, lat], zoom, duration: 1200, essential: true });
    },
    []
  );

  const fitBounds = useCallback(
    (bounds: [[number, number], [number, number]], padding = 60) => {
      mapRef.current?.fitBounds(bounds, { padding, duration: 800 });
    },
    []
  );

  return { mapRef, flyTo, fitBounds };
}
