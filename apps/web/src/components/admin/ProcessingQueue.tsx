'use client';
import useSWR from 'swr';
import { useState } from 'react';
import { RefreshCw, CheckCircle, Clock, AlertCircle, Loader, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';
import { formatDate, fileSizeLabel, fileTypeIcon } from '@/lib/utils';
import type { Upload, ProcessingLogEntry } from '@bhumimap/shared';

function StatusIcon({ status }: { status: string }) {
  if (status === 'completed') return <CheckCircle size={14} className="text-accent-success" />;
  if (status === 'failed') return <AlertCircle size={14} className="text-accent-danger" />;
  if (status === 'processing') return <Loader size={14} className="text-accent-primary animate-spin" />;
  return <Clock size={14} className="text-text-muted" />;
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, 'success' | 'danger' | 'default' | 'muted'> = {
    completed: 'success',
    failed: 'danger',
    processing: 'default',
    pending: 'muted',
  };
  return <Badge variant={variants[status] ?? 'muted'}>{status}</Badge>;
}

function UploadRow({ upload, onRefresh }: { upload: Upload; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [approving, setApproving] = useState(false);
  const [reprocessing, setReprocessing] = useState(false);
  const { toast } = useToast();

  const handleApprove = async () => {
    setApproving(true);
    try {
      const result = await api.uploads.approve(upload.id) as Record<string, unknown>;
      toast(`Saved: ${result['created']} created, ${result['updated']} updated`, 'success');
      onRefresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Approval failed', 'error');
    } finally {
      setApproving(false);
    }
  };

  const handleReprocess = async () => {
    setReprocessing(true);
    try {
      await api.uploads.process(upload.id);
      toast('Reprocessing queued', 'info');
      onRefresh();
    } catch {
      toast('Failed to reprocess', 'error');
    } finally {
      setReprocessing(false);
    }
  };

  const logs = (upload.processingLog ?? []) as ProcessingLogEntry[];
  const extractedCount = (upload.extractedData as Record<string, unknown[]> | null)?.['parcels']?.length ?? 0;

  return (
    <div className="bg-bg-card rounded-xl border border-white/5 overflow-hidden">
      <div
        className="flex items-center gap-3 px-5 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={() => setExpanded((e) => !e)}
      >
        <span className="text-xl shrink-0">{fileTypeIcon(upload.fileType)}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate">{upload.fileName}</span>
            <StatusBadge status={upload.status} />
          </div>
          <div className="text-xs text-text-muted mt-0.5">
            {fileSizeLabel(upload.fileSize)} · {upload.documentType ?? 'Unknown type'} · {formatDate(upload.createdAt)}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusIcon status={upload.status} />
          {expanded ? <ChevronUp size={14} className="text-text-muted" /> : <ChevronDown size={14} className="text-text-muted" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-white/5 px-5 py-4 space-y-4">
          {/* Processing log */}
          {logs.length > 0 && (
            <div>
              <h4 className="text-[10px] font-medium uppercase tracking-widest text-text-muted mb-2">Processing Log</h4>
              <div className="space-y-1 max-h-40 overflow-y-auto scrollbar-thin">
                {logs.map((l, i) => (
                  <div key={i} className={`flex items-start gap-2 text-xs ${
                    l.level === 'error' ? 'text-accent-danger' :
                    l.level === 'success' ? 'text-accent-success' :
                    l.level === 'warn' ? 'text-accent-warning' :
                    'text-text-secondary'
                  }`}>
                    <span className="font-data text-text-muted shrink-0">{new Date(l.timestamp).toLocaleTimeString()}</span>
                    <span>[{l.step}]</span>
                    <span>{l.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error */}
          {upload.errorMessage && (
            <div className="bg-accent-danger/10 border border-accent-danger/20 rounded-lg px-4 py-3 text-sm text-accent-danger">
              {upload.errorMessage}
            </div>
          )}

          {/* Extracted data preview */}
          {upload.extractedData && (
            <div>
              <h4 className="text-[10px] font-medium uppercase tracking-widest text-text-muted mb-2">
                Extracted Data ({extractedCount} parcel{extractedCount !== 1 ? 's' : ''})
              </h4>
              <div className="bg-bg-primary rounded-lg p-3 max-h-48 overflow-auto scrollbar-thin">
                <pre className="text-xs font-data text-text-secondary whitespace-pre-wrap">
                  {JSON.stringify(upload.extractedData, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            {upload.status === 'completed' && upload.extractedData && (
              <Button size="sm" onClick={handleApprove} isLoading={approving}>
                <CheckCircle size={13} /> Approve & Save
              </Button>
            )}
            {(upload.status === 'failed' || upload.status === 'completed') && (
              <Button variant="secondary" size="sm" onClick={handleReprocess} isLoading={reprocessing}>
                <RefreshCw size={13} /> Reprocess
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProcessingQueue() {
  const { data, isLoading, mutate } = useSWR<Upload[]>(
    'uploads',
    () => api.uploads.list() as Promise<Upload[]>,
    { refreshInterval: 5000 }
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-text-secondary">{data?.length ?? 0} uploads</p>
        <Button variant="ghost" size="sm" onClick={() => mutate()}>
          <RefreshCw size={13} /> Refresh
        </Button>
      </div>

      {isLoading && (
        <div className="text-center py-12 text-text-muted">Loading uploads...</div>
      )}

      {!isLoading && (!data || data.length === 0) && (
        <div className="text-center py-12 text-text-muted">
          <Clock size={32} className="mx-auto mb-3 opacity-30" />
          <p>No uploads yet. Upload files from the Upload page.</p>
        </div>
      )}

      {data?.map((upload) => (
        <UploadRow key={upload.id} upload={upload} onRefresh={() => mutate()} />
      ))}
    </div>
  );
}
