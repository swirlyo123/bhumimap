'use client';
import { useCallback, useState } from 'react';
import { Upload, X, CheckCircle, AlertCircle, File } from 'lucide-react';
import { useUpload } from '@/hooks/useUpload';
import { Button } from '@/components/ui/Button';
import { DEVANAHALLI_VILLAGES, DOCUMENT_TYPES } from '@bhumimap/shared';
import { fileSizeLabel, fileTypeIcon, cn } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

export function FileUploader() {
  const { files, isUploading, addFiles, removeFile, uploadAll, clear } = useUpload();
  const { toast } = useToast();
  const [isDragOver, setIsDragOver] = useState(false);
  const [documentType, setDocumentType] = useState('');
  const [villageName, setVillageName] = useState('');
  const [notes, setNotes] = useState('');

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const dropped = Array.from(e.dataTransfer.files);
      addFiles(dropped);
    },
    [addFiles]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) addFiles(Array.from(e.target.files));
    },
    [addFiles]
  );

  const handleUpload = async () => {
    try {
      await uploadAll({ documentType, villageName, notes });
      toast('Files uploaded and queued for AI processing', 'success');
    } catch {
      toast('Upload failed', 'error');
    }
  };

  const pendingCount = files.filter((f) => f.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        className={cn(
          'border-2 border-dashed rounded-2xl p-12 text-center transition-colors cursor-pointer',
          isDragOver ? 'border-accent-primary/60 bg-accent-primary/5' : 'border-white/10 hover:border-white/20'
        )}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <Upload size={32} className={`mx-auto mb-4 ${isDragOver ? 'text-accent-primary' : 'text-text-muted'}`} />
        <h3 className="font-semibold mb-2">Drop files here or click to browse</h3>
        <p className="text-sm text-text-muted">
          Supports PDF, PNG, JPG, TIFF, CSV, JSON, XLSX · Max 50MB per file
        </p>
        <input
          id="file-input"
          type="file"
          multiple
          className="hidden"
          onChange={handleFileInput}
          accept=".pdf,.png,.jpg,.jpeg,.tiff,.tif,.csv,.json,.xlsx"
        />
      </div>

      {/* Metadata */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-widest text-text-muted mb-1.5">
            Document Type
          </label>
          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            className="w-full bg-bg-card border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-accent-primary/40"
          >
            <option value="">Select type...</option>
            {DOCUMENT_TYPES.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-widest text-text-muted mb-1.5">
            Village
          </label>
          <select
            value={villageName}
            onChange={(e) => setVillageName(e.target.value)}
            className="w-full bg-bg-card border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-accent-primary/40"
          >
            <option value="">Select village...</option>
            {DEVANAHALLI_VILLAGES.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium uppercase tracking-widest text-text-muted mb-1.5">
            Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Any additional context about these files..."
            className="w-full bg-bg-card border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-primary/40 resize-none"
          />
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((f) => (
            <div key={f.id} className="flex items-center gap-3 bg-bg-card rounded-lg px-4 py-3 border border-white/5">
              <span className="text-xl">{fileTypeIcon(f.file.type)}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{f.file.name}</div>
                <div className="text-xs text-text-muted">{fileSizeLabel(f.file.size)}</div>
                {f.status === 'uploading' && (
                  <div className="mt-1.5 h-1 bg-bg-hover rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent-primary rounded-full transition-all"
                      style={{ width: `${f.progress}%` }}
                    />
                  </div>
                )}
              </div>
              <div className="shrink-0">
                {f.status === 'done' && <CheckCircle size={16} className="text-accent-success" />}
                {f.status === 'error' && <AlertCircle size={16} className="text-accent-danger" />}
                {f.status === 'pending' && (
                  <button onClick={() => removeFile(f.id)} className="text-text-muted hover:text-white transition-colors">
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      {files.length > 0 && (
        <div className="flex items-center gap-3">
          <Button
            onClick={handleUpload}
            isLoading={isUploading}
            disabled={pendingCount === 0}
            size="md"
          >
            <Upload size={16} />
            Upload & Process {pendingCount > 0 ? `(${pendingCount})` : ''}
          </Button>
          <Button variant="ghost" size="md" onClick={clear}>
            Clear all
          </Button>
        </div>
      )}
    </div>
  );
}
