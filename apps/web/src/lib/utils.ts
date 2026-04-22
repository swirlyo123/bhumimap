import clsx, { ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatArea(sqft: number | null | undefined): string {
  if (!sqft) return '—';
  const acres = (sqft / 43560).toFixed(2);
  const guntas = (sqft / 1089).toFixed(1);
  return `${acres} ac · ${guntas} guntas`;
}

export function formatCurrency(value: number | null | undefined, suffix = ''): string {
  if (value == null) return '—';
  return `₹${value.toLocaleString('en-IN')}${suffix}`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function confidenceLabel(confidence: number | null | undefined): string {
  if (confidence == null) return 'Unknown';
  if (confidence >= 0.9) return 'High';
  if (confidence >= 0.7) return 'Medium';
  return 'Low';
}

export function confidenceColor(confidence: number | null | undefined): string {
  if (confidence == null) return 'text-text-muted';
  if (confidence >= 0.9) return 'text-accent-success';
  if (confidence >= 0.7) return 'text-accent-warning';
  return 'text-accent-danger';
}

export function fileSizeLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function fileTypeIcon(fileType: string): string {
  if (fileType.includes('pdf')) return '📄';
  if (fileType.includes('image')) return '🖼️';
  if (fileType.includes('csv') || fileType.includes('spreadsheet')) return '📊';
  if (fileType.includes('json')) return '📋';
  return '📁';
}
