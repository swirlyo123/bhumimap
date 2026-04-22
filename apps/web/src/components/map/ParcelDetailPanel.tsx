'use client';
import { X, CheckCircle, Shield, AlertTriangle, FileText, Edit, Flag } from 'lucide-react';
import type { Parcel, Encumbrance, Mutation } from '@bhumimap/shared';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatArea, formatCurrency, formatDate, confidenceLabel, confidenceColor, cn } from '@/lib/utils';
import { getLandTypeColor, getStatusColor } from '@/lib/maplibre';
import { api } from '@/lib/api';
import { useState } from 'react';

interface Props {
  parcel: Parcel | null;
  isOpen: boolean;
  onClose: () => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-white/5 pt-4 mt-4">
      <h4 className="text-[10px] font-medium uppercase tracking-widest text-text-muted mb-3">{title}</h4>
      {children}
    </div>
  );
}

function Row({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <span className="text-text-muted text-xs shrink-0">{label}</span>
      <span className={cn('text-sm text-right', mono ? 'font-data' : '')}>{value ?? '—'}</span>
    </div>
  );
}

export function ParcelDetailPanel({ parcel, isOpen, onClose }: Props) {
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleVerify = async () => {
    if (!parcel) return;
    setVerifying(true);
    try {
      await api.parcels.verify(parcel.id);
      setVerified(true);
    } finally {
      setVerifying(false);
    }
  };

  if (!isOpen) return null;

  const landColor = parcel ? getLandTypeColor(parcel.landType) : '#78909C';
  const encumbrances = (parcel?.encumbrances ?? []) as Encumbrance[];
  const mutations = (parcel?.mutations ?? []) as Mutation[];
  const isVerified = verified || parcel?.verified;

  return (
    <div className="absolute top-0 right-0 bottom-9 w-[500px] z-30 animate-slide-in-right">
      <div className="h-full glass border-l border-white/10 flex flex-col shadow-2xl">
        {/* Header */}
        <div
          className="flex items-start justify-between px-5 py-4 border-b border-white/5"
          style={{ borderTopColor: landColor, borderTopWidth: 3 }}
        >
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-data text-2xl font-bold text-white">
                {parcel ? `Sy.No. ${parcel.surveyNumber}` : '...'}
              </span>
              {parcel?.subDivision && (
                <Badge variant="muted">/{parcel.subDivision}</Badge>
              )}
            </div>
            <div className="text-text-secondary text-sm">
              {parcel ? `${parcel.village}, ${parcel.hobli ?? parcel.taluk} Hobli` : 'Loading...'}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-text-muted hover:text-white transition-colors mt-0.5"
          >
            <X size={16} />
          </button>
        </div>

        {!parcel && (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {parcel && (
          <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4">
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span
                className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium"
                style={{ background: `${landColor}22`, color: landColor }}
              >
                {parcel.landType ?? 'Unknown type'}
              </span>
              {parcel.registrationStatus && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium"
                  style={{
                    background: `${getStatusColor(parcel.registrationStatus)}22`,
                    color: getStatusColor(parcel.registrationStatus),
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: getStatusColor(parcel.registrationStatus) }} />
                  {parcel.registrationStatus}
                </span>
              )}
              {parcel.ownershipType && <Badge variant="muted">{parcel.ownershipType}</Badge>}
              {isVerified ? (
                <Badge variant="success">
                  <CheckCircle size={10} className="mr-1" /> Verified
                </Badge>
              ) : (
                <Badge variant="warning">Unverified</Badge>
              )}
              <Badge
                variant="muted"
                className={confidenceColor(parcel.confidence)}
              >
                {confidenceLabel(parcel.confidence)} confidence
              </Badge>
            </div>

            {/* Owner */}
            <Section title="Ownership">
              <Row label="Owner" value={<span className="font-medium">{parcel.ownerName}</span>} />
              <Row label="Father's Name" value={parcel.ownerFatherName} />
              <Row label="Address" value={<span className="text-xs">{parcel.ownerAddress}</span>} />
              <Row label="Type" value={parcel.ownershipType} />
            </Section>

            {/* Land details */}
            <Section title="Land Details">
              <Row label="Area" value={<span className="font-data">{formatArea(parcel.totalAreaSqft)}</span>} />
              <Row label="Sqft" value={<span className="font-data">{parcel.totalAreaSqft?.toLocaleString('en-IN')}</span>} mono />
              <Row label="Land Use" value={parcel.landUse} />
              <Row label="Soil Type" value={parcel.soilType} />
            </Section>

            {/* Revenue */}
            <Section title="Revenue Details">
              <Row label="Assessment No." value={<span className="font-data text-xs">{parcel.assessmentNumber}</span>} />
              <Row label="Phani No." value={<span className="font-data text-xs">{parcel.phaniNumber}</span>} />
              <Row label="Annual Rent" value={formatCurrency(parcel.annualRent, '/yr')} />
              <Row label="Cess" value={formatCurrency(parcel.cess, '/yr')} />
              <Row label="Guidance Value" value={formatCurrency(parcel.guidanceValue, '/sqft')} />
            </Section>

            {/* Encumbrances */}
            {encumbrances.length > 0 && (
              <Section title={`Encumbrances (${encumbrances.length})`}>
                {encumbrances.map((enc, i) => (
                  <div key={i} className="bg-bg-card rounded-lg p-3 mb-2 border border-white/5">
                    <div className="flex items-center justify-between mb-1">
                      <Badge variant="warning">{enc.type}</Badge>
                      <span className="text-xs text-text-muted font-data">{formatDate(enc.date)}</span>
                    </div>
                    <p className="text-xs text-text-secondary">{enc.details}</p>
                    {enc.party && <p className="text-xs text-text-muted mt-1">Party: {enc.party}</p>}
                  </div>
                ))}
              </Section>
            )}

            {/* Mutations */}
            {mutations.length > 0 && (
              <Section title={`Mutation History (${mutations.length})`}>
                <div className="relative pl-4">
                  <div className="absolute left-1 top-2 bottom-2 w-px bg-white/10" />
                  {mutations.map((mut, i) => (
                    <div key={i} className="relative mb-4 last:mb-0">
                      <div className="absolute -left-3 top-1 w-2 h-2 rounded-full bg-accent-primary" />
                      <div className="bg-bg-card rounded-lg p-3 border border-white/5">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-data text-xs text-accent-primary">{mut.mutationNumber}</span>
                          <span className="text-xs text-text-muted">{formatDate(mut.date)}</span>
                        </div>
                        <p className="text-xs text-text-secondary">
                          {mut.fromOwner} → <span className="text-white">{mut.toOwner}</span>
                        </p>
                        <Badge variant="muted" className="mt-1">{mut.reason}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Data quality */}
            <Section title="Data Quality">
              <Row label="Source" value={<span className="font-data text-xs">{parcel.dataSource}</span>} />
              <Row label="Confidence" value={
                <span className={cn('font-data', confidenceColor(parcel.confidence))}>
                  {parcel.confidence != null ? `${(parcel.confidence * 100).toFixed(0)}%` : '—'}
                </span>
              } />
              <Row label="Last Updated" value={<span className="font-data text-xs">{formatDate(parcel.updatedAt)}</span>} />
              {parcel.notes && (
                <div className="mt-2 bg-bg-card rounded-lg p-3 border border-white/5">
                  <p className="text-xs text-text-secondary">{parcel.notes}</p>
                </div>
              )}
            </Section>
          </div>
        )}

        {/* Actions */}
        {parcel && (
          <div className="px-5 py-4 border-t border-white/5 flex gap-2">
            {!isVerified && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleVerify}
                isLoading={verifying}
                className="flex-1"
              >
                <Shield size={13} />
                Verify
              </Button>
            )}
            <Button variant="ghost" size="sm" className="flex-1">
              <Edit size={13} />
              Edit
            </Button>
            <Button variant="ghost" size="sm">
              <FileText size={13} />
            </Button>
            <Button variant="ghost" size="sm">
              <Flag size={13} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
