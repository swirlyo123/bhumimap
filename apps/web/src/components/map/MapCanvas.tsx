'use client';
import { useRef, useState, useCallback } from 'react';
import Map, { type MapRef, NavigationControl, ScaleControl } from 'react-map-gl/maplibre';
import type { MapLayerMouseEvent } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { FREE_MAP_STYLES, type FreeMapStyleKey } from '@/lib/maplibre';
import { DEVANAHALLI_CENTER, DEFAULT_ZOOM } from '@bhumimap/shared';
import { ParcelLayer } from './ParcelLayer';
import { ParcelPopup } from './ParcelPopup';
import { ParcelDetailPanel } from './ParcelDetailPanel';
import { SearchOverlay } from './SearchOverlay';
import { FilterControls } from './FilterControls';
import { LayerSwitcher } from './LayerSwitcher';
import { DrawTool } from './DrawTool';
import type { ParcelFilter } from '@/types/map';
import { api } from '@/lib/api';
import type { Parcel } from '@bhumimap/shared';
import { StatusLegend } from './StatusLegend';

interface HoveredParcel {
  id: string;
  surveyNumber: string;
  village: string;
  registrationStatus: string;
  x: number;
  y: number;
}

export function MapCanvas() {
  const mapRef = useRef<MapRef>(null);
  const [mapStyle, setMapStyle] = useState<FreeMapStyleKey>('dark');
  const [showParcels, setShowParcels] = useState(true);
  const [hoveredParcel, setHoveredParcel] = useState<HoveredParcel | null>(null);
  const [selectedParcelId, setSelectedParcelId] = useState<string | null>(null);
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [filters, setFilters] = useState<ParcelFilter>({});
  const [showFilters, setShowFilters] = useState(false);
  const [cursor, setCursor] = useState('default');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [parcelCount, setParcelCount] = useState(0);
  const [drawMode, setDrawMode] = useState(false);
  const hoveredIdRef = useRef<string | null>(null);

  const handleMouseMove = useCallback((e: MapLayerMouseEvent) => {
    setCoords({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    const features = e.features;
    if (features && features.length > 0) {
      const f = features[0]!;
      const id = String(f.properties?.['id'] ?? f.id ?? '');
      if (id && id !== hoveredIdRef.current) {
        if (hoveredIdRef.current) {
          try {
            mapRef.current?.getMap().setFeatureState(
              { source: 'parcels', sourceLayer: 'parcels', id: hoveredIdRef.current },
              { hover: false }
            );
          } catch {}
        }
        try {
          mapRef.current?.getMap().setFeatureState(
            { source: 'parcels', sourceLayer: 'parcels', id },
            { hover: true }
          );
        } catch {}
        hoveredIdRef.current = id;
      }
      setHoveredParcel({
        id,
        surveyNumber: String(f.properties?.['survey_number'] ?? ''),
        village: String(f.properties?.['village'] ?? ''),
        registrationStatus: String(f.properties?.['registration_status'] ?? 'Unknown'),
        x: e.point.x,
        y: e.point.y,
      });
      setCursor('pointer');
    } else {
      if (hoveredIdRef.current) {
        try {
          mapRef.current?.getMap().setFeatureState(
            { source: 'parcels', sourceLayer: 'parcels', id: hoveredIdRef.current },
            { hover: false }
          );
        } catch {}
        hoveredIdRef.current = null;
      }
      setHoveredParcel(null);
      setCursor('default');
    }
  }, []);

  const handleClick = useCallback(async (e: MapLayerMouseEvent) => {
    if (drawMode) return;
    const features = e.features;
    if (!features || features.length === 0) {
      setSelectedParcelId(null);
      setSelectedParcel(null);
      setIsPanelOpen(false);
      return;
    }
    const f = features[0]!;
    const id = String(f.properties?.['id'] ?? f.id ?? '');
    if (!id) return;

    setSelectedParcelId(id);
    setIsPanelOpen(true);
    setSelectedParcel(null);

    try {
      const parcel = await api.parcels.get(id) as Parcel;
      setSelectedParcel(parcel);
      mapRef.current?.flyTo({
        center: [e.lngLat.lng, e.lngLat.lat],
        zoom: Math.max(zoom, 15),
        duration: 800,
      });
    } catch (err) {
      console.error('Failed to load parcel', err);
    }
  }, [drawMode, zoom]);

  const flyToParcel = useCallback((lng: number, lat: number, id?: string) => {
    mapRef.current?.flyTo({ center: [lng, lat], zoom: 16, duration: 1200 });
    if (id) setSelectedParcelId(id);
  }, []);

  return (
    <div className="relative w-full h-full bg-bg-primary">
      <Map
        ref={mapRef}
        mapStyle={FREE_MAP_STYLES[mapStyle]}
        initialViewState={{
          longitude: DEVANAHALLI_CENTER[0],
          latitude: DEVANAHALLI_CENTER[1],
          zoom: DEFAULT_ZOOM,
        }}
        cursor={cursor}
        interactiveLayerIds={showParcels ? ['parcels-fill'] : []}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => { setHoveredParcel(null); setCursor('default'); }}
        onClick={handleClick}
        onZoom={(e) => setZoom(e.viewState.zoom)}
        style={{ width: '100%', height: '100%' }}
      >
        <NavigationControl position="top-right" style={{ marginTop: '140px' }} />
        <ScaleControl position="bottom-left" style={{ marginBottom: '40px', marginLeft: '12px' }} />

        {showParcels && (
          <ParcelLayer
            selectedId={selectedParcelId}
            filters={filters}
            onCountChange={setParcelCount}
          />
        )}

        {hoveredParcel && (
          <ParcelPopup
            surveyNumber={hoveredParcel.surveyNumber}
            village={hoveredParcel.village}
            registrationStatus={hoveredParcel.registrationStatus}
            x={hoveredParcel.x}
            y={hoveredParcel.y}
          />
        )}

        {drawMode && <DrawTool onExit={() => setDrawMode(false)} />}
      </Map>

      <SearchOverlay onSelectParcel={flyToParcel} />

      <LayerSwitcher
        currentStyle={mapStyle}
        showParcels={showParcels}
        onStyleChange={setMapStyle}
        onToggleParcels={setShowParcels}
      />

      <button
        onClick={() => setShowFilters((s) => !s)}
        className="absolute left-4 top-1/2 -translate-y-1/2 glass rounded-lg px-3 py-2 text-xs font-medium text-text-secondary hover:text-white transition-colors border border-white/10 z-10"
      >
        Filters {Object.values(filters).some(Boolean) && <span className="text-accent-primary ml-1">●</span>}
      </button>

      {showFilters && (
        <FilterControls
          filters={filters}
          onChange={setFilters}
          onClose={() => setShowFilters(false)}
        />
      )}

      <button
        onClick={() => setDrawMode((d) => !d)}
        className={`absolute right-4 glass rounded-lg px-3 py-2 text-xs font-medium transition-colors border z-10 ${
          drawMode
            ? 'text-accent-primary border-accent-primary/30 bg-accent-primary/10'
            : 'text-text-secondary hover:text-white border-white/10'
        }`}
        style={{ top: '280px' }}
        title="Measure area"
      >
        ◻ Measure
      </button>

      <StatusLegend />

      <ParcelDetailPanel
        parcel={selectedParcel}
        isOpen={isPanelOpen}
        onClose={() => { setIsPanelOpen(false); setSelectedParcelId(null); setSelectedParcel(null); }}
      />

      <div className="absolute bottom-0 left-0 right-0 h-9 glass border-t border-white/5 flex items-center px-4 gap-6 text-xs font-data text-text-muted z-10">
        {coords && <span>{coords.lat.toFixed(5)}°N, {coords.lng.toFixed(5)}°E</span>}
        <span>Zoom: {zoom.toFixed(1)}</span>
        <span>{parcelCount} parcels visible</span>
      </div>
    </div>
  );
}
