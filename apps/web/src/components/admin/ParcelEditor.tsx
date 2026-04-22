'use client';
import { useState } from 'react';
import { Save } from 'lucide-react';
import type { Parcel } from '@bhumimap/shared';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { LAND_TYPES, LAND_USES, OWNERSHIP_TYPES, DEVANAHALLI_VILLAGES } from '@bhumimap/shared';

interface Props {
  parcel: Parcel;
  onSave: (updated: Parcel) => void;
}

export function ParcelEditor({ parcel, onSave }: Props) {
  const [form, setForm] = useState({ ...parcel });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const set = (key: keyof Parcel, value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.parcels.update(parcel.id, form) as Parcel;
      toast('Parcel updated', 'success');
      onSave(updated);
    } catch {
      toast('Failed to update parcel', 'error');
    } finally {
      setSaving(false);
    }
  };

  const SelectField = ({
    label,
    field,
    options,
  }: {
    label: string;
    field: keyof Parcel;
    options: readonly string[];
  }) => (
    <div>
      <label className="block text-xs font-medium uppercase tracking-widest text-text-muted mb-1.5">{label}</label>
      <select
        value={(form[field] as string) ?? ''}
        onChange={(e) => set(field, e.target.value || null)}
        className="w-full bg-bg-primary border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-accent-primary/40"
      >
        <option value="">—</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Survey Number"
          value={form.surveyNumber ?? ''}
          onChange={(e) => set('surveyNumber', e.target.value)}
        />
        <Input
          label="Sub Division"
          value={form.subDivision ?? ''}
          onChange={(e) => set('subDivision', e.target.value || null)}
        />
        <SelectField label="Village" field="village" options={DEVANAHALLI_VILLAGES} />
        <Input label="Hobli" value={form.hobli ?? ''} onChange={(e) => set('hobli', e.target.value || null)} />
        <Input label="Owner Name" value={form.ownerName ?? ''} onChange={(e) => set('ownerName', e.target.value || null)} />
        <Input label="Father's Name" value={form.ownerFatherName ?? ''} onChange={(e) => set('ownerFatherName', e.target.value || null)} />
        <SelectField label="Ownership Type" field="ownershipType" options={OWNERSHIP_TYPES} />
        <SelectField label="Land Type" field="landType" options={LAND_TYPES} />
        <SelectField label="Land Use" field="landUse" options={LAND_USES} />
        <Input label="Soil Type" value={form.soilType ?? ''} onChange={(e) => set('soilType', e.target.value || null)} />
        <Input
          label="Area (Sqft)"
          type="number"
          value={form.totalAreaSqft ?? ''}
          onChange={(e) => set('totalAreaSqft', e.target.value ? Number(e.target.value) : null)}
        />
        <Input
          label="Guidance Value (₹/sqft)"
          type="number"
          value={form.guidanceValue ?? ''}
          onChange={(e) => set('guidanceValue', e.target.value ? Number(e.target.value) : null)}
        />
      </div>

      <Button onClick={handleSave} isLoading={saving}>
        <Save size={14} /> Save Changes
      </Button>
    </div>
  );
}
