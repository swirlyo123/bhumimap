'use client';
import { getStatusColor } from '@/lib/maplibre';

interface ParcelPopupProps {
  surveyNumber: string;
  village: string;
  registrationStatus: string;
  x: number;
  y: number;
}

export function ParcelPopup({ surveyNumber, village, registrationStatus, x, y }: ParcelPopupProps) {
  const color = getStatusColor(registrationStatus);
  return (
    <div
      className="fixed z-20 pointer-events-none"
      style={{ left: x + 12, top: y - 48 }}
    >
      <div className="glass rounded-lg px-3 py-2 border border-white/10 shadow-lg text-xs whitespace-nowrap">
        <div className="font-data font-medium text-white">Sy.No. {surveyNumber}</div>
        <div className="text-text-muted mt-0.5">{village}</div>
        <div className="mt-1 flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
          <span style={{ color }}>{registrationStatus}</span>
        </div>
      </div>
    </div>
  );
}
