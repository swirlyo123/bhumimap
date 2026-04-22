'use client';
import { Layers } from 'lucide-react';
import { useState } from 'react';
import { FREE_MAP_STYLES, type FreeMapStyleKey } from '@/lib/maplibre';
import { cn } from '@/lib/utils';

interface Props {
  currentStyle: FreeMapStyleKey;
  showParcels: boolean;
  onStyleChange: (style: FreeMapStyleKey) => void;
  onToggleParcels: (show: boolean) => void;
}

const STYLE_LABELS: Record<FreeMapStyleKey, string> = {
  dark: 'Dark',
  light: 'Light',
  satellite: 'Satellite',
  voyager: 'Voyager',
};

export function LayerSwitcher({ currentStyle, showParcels, onStyleChange, onToggleParcels }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="absolute top-4 right-4 z-20">
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'glass rounded-xl px-3 py-2.5 border border-white/10 flex items-center gap-2 text-sm font-medium transition-colors',
          open ? 'text-white border-accent-primary/30' : 'text-text-secondary hover:text-white'
        )}
      >
        <Layers size={16} />
        Layers
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1 w-52 glass rounded-xl border border-white/10 shadow-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5">
            <p className="text-[10px] font-medium uppercase tracking-widest text-text-muted mb-2">Map Style</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(FREE_MAP_STYLES) as FreeMapStyleKey[]).map((style) => (
                <button
                  key={style}
                  onClick={() => onStyleChange(style)}
                  className={cn(
                    'py-1.5 rounded-lg text-xs font-medium transition-colors border',
                    currentStyle === style
                      ? 'bg-accent-primary/20 border-accent-primary/40 text-accent-primary'
                      : 'bg-bg-card border-white/5 text-text-secondary hover:text-white'
                  )}
                >
                  {STYLE_LABELS[style]}
                </button>
              ))}
            </div>
          </div>

          <div className="px-4 py-3">
            <p className="text-[10px] font-medium uppercase tracking-widest text-text-muted mb-2">Layers</p>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-text-secondary">Parcel boundaries</span>
              <div
                onClick={() => onToggleParcels(!showParcels)}
                className={cn(
                  'w-9 h-5 rounded-full transition-colors relative',
                  showParcels ? 'bg-accent-primary' : 'bg-bg-hover'
                )}
              >
                <div
                  className={cn(
                    'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform',
                    showParcels ? 'translate-x-4' : 'translate-x-0.5'
                  )}
                />
              </div>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
