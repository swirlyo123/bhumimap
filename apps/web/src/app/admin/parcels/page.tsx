'use client';
import { useState } from 'react';
import useSWR from 'swr';
import { CheckCircle, Edit2, Trash2, ExternalLink } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ParcelEditor } from '@/components/admin/ParcelEditor';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { formatArea, formatCurrency, confidenceLabel, confidenceColor, cn } from '@/lib/utils';
import { getLandTypeColor } from '@/lib/mapbox';
import type { Parcel } from '@bhumimap/shared';
import Link from 'next/link';

function ParcelsTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [editParcel, setEditParcel] = useState<Parcel | null>(null);
  const { toast } = useToast();

  const { data, isLoading, mutate } = useSWR(
    `parcels:admin:${page}:${search}`,
    () => api.parcels.list({ page, limit: 20 }) as Promise<{ data: Parcel[]; total: number; pages: number }>
  );

  const handleVerify = async (id: string) => {
    try {
      await api.parcels.verify(id);
      toast('Parcel verified', 'success');
      mutate();
    } catch {
      toast('Failed to verify', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this parcel?')) return;
    try {
      await api.parcels.delete(id);
      toast('Parcel deleted', 'success');
      mutate();
    } catch {
      toast('Failed to delete', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Search parcels..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="text-sm text-text-muted">{data?.total ?? 0} parcels</span>
      </div>

      <div className="bg-bg-card rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5 text-[10px] font-medium uppercase tracking-widest text-text-muted">
              <th className="px-4 py-3 text-left">Survey No.</th>
              <th className="px-4 py-3 text-left">Village</th>
              <th className="px-4 py-3 text-left">Owner</th>
              <th className="px-4 py-3 text-left">Area</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Confidence</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-text-muted">Loading...</td>
              </tr>
            )}
            {data?.data.map((parcel) => {
              const color = getLandTypeColor(parcel.landType);
              return (
                <tr key={parcel.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 font-data font-medium">{parcel.surveyNumber}</td>
                  <td className="px-4 py-3 text-text-secondary">{parcel.village}</td>
                  <td className="px-4 py-3 text-text-secondary truncate max-w-[160px]">{parcel.ownerName ?? '—'}</td>
                  <td className="px-4 py-3 font-data text-xs text-text-secondary">{formatArea(parcel.totalAreaSqft)}</td>
                  <td className="px-4 py-3">
                    {parcel.landType && (
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        style={{ background: `${color}22`, color }}
                      >
                        {parcel.landType}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('text-xs font-data', confidenceColor(parcel.confidence))}>
                      {parcel.confidence != null ? `${(parcel.confidence * 100).toFixed(0)}%` : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {parcel.verified ? (
                      <Badge variant="success">Verified</Badge>
                    ) : (
                      <Badge variant="muted">Unverified</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {!parcel.verified && (
                        <button
                          onClick={() => handleVerify(parcel.id)}
                          className="p-1.5 hover:bg-accent-success/10 text-text-muted hover:text-accent-success rounded-md transition-colors"
                          title="Verify"
                        >
                          <CheckCircle size={14} />
                        </button>
                      )}
                      <button
                        onClick={() => setEditParcel(parcel)}
                        className="p-1.5 hover:bg-white/10 text-text-muted hover:text-white rounded-md transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(parcel.id)}
                        className="p-1.5 hover:bg-accent-danger/10 text-text-muted hover:text-accent-danger rounded-md transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-text-muted">Page {page} of {data.pages}</span>
          <Button variant="ghost" size="sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      {/* Edit modal */}
      <Modal
        open={!!editParcel}
        onClose={() => setEditParcel(null)}
        title={editParcel ? `Edit Sy.No. ${editParcel.surveyNumber}` : ''}
        size="lg"
      >
        {editParcel && (
          <ParcelEditor
            parcel={editParcel}
            onSave={() => {
              setEditParcel(null);
              mutate();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

export default function ParcelsPage() {
  return (
    <ToastProvider>
      <div className="p-8">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-1">Manage Parcels</h1>
            <p className="text-text-secondary text-sm">View, edit, and verify land parcel records.</p>
          </div>
          <Link href="/map">
            <Button variant="secondary" size="sm">
              <ExternalLink size={14} /> View on Map
            </Button>
          </Link>
        </div>
        <ParcelsTable />
      </div>
    </ToastProvider>
  );
}
