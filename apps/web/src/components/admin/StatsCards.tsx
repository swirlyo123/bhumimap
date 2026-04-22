'use client';
import { useStats } from '@/hooks/useParcelData';
import { Database, CheckCircle, Upload, Clock } from 'lucide-react';

export function StatsCards() {
  const { stats, isLoading } = useStats();
  const s = stats as Record<string, number> | undefined;

  const cards = [
    {
      label: 'Total Parcels',
      value: s?.['totalParcels'] ?? '—',
      icon: Database,
      color: 'text-accent-primary',
      bg: 'bg-accent-primary/10',
    },
    {
      label: 'Verified',
      value: s?.['verifiedParcels'] ?? '—',
      icon: CheckCircle,
      color: 'text-accent-success',
      bg: 'bg-accent-success/10',
    },
    {
      label: 'Total Uploads',
      value: s?.['totalUploads'] ?? '—',
      icon: Upload,
      color: 'text-accent-warning',
      bg: 'bg-accent-warning/10',
    },
    {
      label: 'Pending Processing',
      value: s?.['pendingUploads'] ?? '—',
      icon: Clock,
      color: 'text-accent-purple',
      bg: 'bg-accent-purple/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="bg-bg-card rounded-xl border border-white/5 p-5">
          <div className={`w-10 h-10 ${c.bg} rounded-lg flex items-center justify-center mb-4`}>
            <c.icon size={18} className={c.color} />
          </div>
          <div className={`text-3xl font-bold font-data mb-1 ${isLoading ? 'text-text-muted animate-pulse' : ''}`}>
            {isLoading ? '...' : String(c.value)}
          </div>
          <div className="text-sm text-text-secondary">{c.label}</div>
        </div>
      ))}
    </div>
  );
}
