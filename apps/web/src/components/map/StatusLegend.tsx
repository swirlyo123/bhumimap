'use client';
import { REGISTRATION_COLORS } from '@/lib/maplibre';

const LABELS: [string, string][] = [
  ['Registered', REGISTRATION_COLORS['Registered']!],
  ['Unregistered', REGISTRATION_COLORS['Unregistered']!],
  ['Under Registration', REGISTRATION_COLORS['Under Registration']!],
  ['Disputed', REGISTRATION_COLORS['Disputed']!],
  ['Government', REGISTRATION_COLORS['Government']!],
];

export function StatusLegend() {
  return (
    <div className="absolute bottom-10 right-4 z-10 glass rounded-xl border border-white/10 px-3 py-2.5 shadow-lg">
      <p className="text-[9px] font-medium uppercase tracking-widest text-text-muted mb-2">Registration Status</p>
      <div className="flex flex-col gap-1.5">
        {LABELS.map(([label, color]) => (
          <div key={label} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: color, opacity: 0.85 }} />
            <span className="text-[11px] text-text-secondary">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
