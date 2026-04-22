'use client';

interface Props {
  data: unknown;
}

export function DataPreview({ data }: Props) {
  return (
    <div className="bg-bg-primary rounded-xl border border-white/5 p-4 overflow-auto max-h-96">
      <pre className="text-xs font-data text-text-secondary whitespace-pre-wrap">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
