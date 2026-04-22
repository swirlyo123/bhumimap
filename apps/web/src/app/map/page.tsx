'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Map, Settings } from 'lucide-react';

const MapCanvas = dynamic(
  () => import('@/components/map/MapCanvas').then((m) => m.MapCanvas),
  { ssr: false, loading: () => <div className="flex-1 flex items-center justify-center bg-bg-primary text-text-muted text-sm">Loading map...</div> }
);

export default function MapPage() {
  return (
    <div className="fixed inset-0 bg-bg-primary flex flex-col">
      <div className="h-10 glass border-b border-white/5 flex items-center justify-between px-4 z-40 shrink-0">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="w-6 h-6 bg-accent-primary rounded flex items-center justify-center">
            <Map size={12} className="text-white" />
          </div>
          <span className="font-bold text-sm">BhumiMap</span>
          <span className="text-text-muted text-xs ml-1">· Devanahalli Explorer</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {[
              { color: '#4CAF50', label: 'Agricultural' },
              { color: '#2196F3', label: 'Residential' },
              { color: '#FF9800', label: 'Commercial' },
              { color: '#9C27B0', label: 'Government' },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1 text-xs text-text-muted">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: l.color }} />
                {l.label}
              </div>
            ))}
          </div>
          <div className="w-px h-4 bg-white/10" />
          <Link href="/admin" className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-white transition-colors">
            <Settings size={13} />
            Admin
          </Link>
        </div>
      </div>
      <div className="flex-1 relative">
        <MapCanvas />
      </div>
    </div>
  );
}
