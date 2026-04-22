'use client';
import { X } from 'lucide-react';
import { DEVANAHALLI_VILLAGES, LAND_TYPES, OWNERSHIP_TYPES } from '@bhumimap/shared';
import { Button } from '@/components/ui/Button';
import type { ParcelFilter } from '@/types/map';

interface Props {
  filters: ParcelFilter;
  onChange: (f: ParcelFilter) => void;
  onClose: () => void;
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-[10px] font-medium uppercase tracking-widest text-text-muted mb-1.5">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-bg-card border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-accent-primary/40"
      >
        <option value="">All</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FilterControls({ filters, onChange, onClose }: Props) {
  const hasFilters = Object.values(filters).some((v) => v !== undefined && v !== '');

  return (
    <div className="absolute left-14 top-1/2 -translate-y-1/2 z-20 w-72 glass rounded-2xl border border-white/10 shadow-2xl">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <h3 className="font-semibold text-sm">Filter Parcels</h3>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-md text-text-muted hover:text-white transition-colors">
          <X size={14} />
        </button>
      </div>

      <div className="px-5 py-4 flex flex-col gap-4">
        <Select
          label="Village"
          value={filters.village ?? ''}
          options={DEVANAHALLI_VILLAGES}
          onChange={(v) => onChange({ ...filters, village: v || undefined })}
        />

        <Select
          label="Land Type"
          value={filters.landType ?? ''}
          options={[...LAND_TYPES]}
          onChange={(v) => onChange({ ...filters, landType: v || undefined })}
        />

        <Select
          label="Ownership Type"
          value={filters.ownershipType ?? ''}
          options={[...OWNERSHIP_TYPES]}
          onChange={(v) => onChange({ ...filters, ownershipType: v || undefined })}
        />

        <div>
          <label className="block text-[10px] font-medium uppercase tracking-widest text-text-muted mb-1.5">
            Verified Status
          </label>
          <div className="flex gap-2">
            {[
              { label: 'All', value: undefined },
              { label: 'Verified', value: true },
              { label: 'Unverified', value: false },
            ].map((opt) => (
              <button
                key={String(opt.value)}
                onClick={() => onChange({ ...filters, verified: opt.value })}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                  filters.verified === opt.value
                    ? 'bg-accent-primary/20 border-accent-primary/40 text-accent-primary'
                    : 'bg-bg-card border-white/10 text-text-secondary hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange({})}
            className="w-full text-accent-danger hover:text-accent-danger"
          >
            Clear all filters
          </Button>
        )}
      </div>
    </div>
  );
}
