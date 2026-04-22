'use client';
import { useState, useCallback } from 'react';
import { api } from '@/lib/api';

export interface UploadFile {
  file: File;
  id: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

export function useUpload() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const addFiles = useCallback((newFiles: File[]) => {
    setFiles((prev) => [
      ...prev,
      ...newFiles.map((f) => ({
        file: f,
        id: crypto.randomUUID(),
        progress: 0,
        status: 'pending' as const,
      })),
    ]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const uploadAll = useCallback(
    async (metadata: { documentType: string; villageName: string; notes: string }) => {
      const pending = files.filter((f) => f.status === 'pending');
      if (!pending.length) return;

      setIsUploading(true);
      const formData = new FormData();
      pending.forEach((f) => formData.append('files', f.file));
      formData.append('documentType', metadata.documentType);
      formData.append('villageName', metadata.villageName);
      formData.append('notes', metadata.notes);

      setFiles((prev) =>
        prev.map((f) =>
          f.status === 'pending' ? { ...f, status: 'uploading', progress: 30 } : f
        )
      );

      try {
        await api.uploads.upload(formData);
        setFiles((prev) =>
          prev.map((f) =>
            f.status === 'uploading' ? { ...f, status: 'done', progress: 100 } : f
          )
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        setFiles((prev) =>
          prev.map((f) =>
            f.status === 'uploading' ? { ...f, status: 'error', error: msg, progress: 0 } : f
          )
        );
      } finally {
        setIsUploading(false);
      }
    },
    [files]
  );

  const clear = useCallback(() => setFiles([]), []);

  return { files, isUploading, addFiles, removeFile, uploadAll, clear };
}
