'use client';
import useSWR from 'swr';
import { Parcel } from '@bhumimap/shared';
import { api } from '@/lib/api';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useParcel(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR<Parcel>(
    id ? `parcel:${id}` : null,
    id ? () => api.parcels.get(id) as Promise<Parcel> : null
  );
  return { parcel: data, error, isLoading, mutate };
}

export function useParcels(params?: Record<string, string | number | boolean>) {
  const key = params ? `parcels:${JSON.stringify(params)}` : 'parcels';
  const { data, error, isLoading, mutate } = useSWR(
    key,
    () => api.parcels.list(params)
  );
  return { data, error, isLoading, mutate };
}

export function useStats() {
  const { data, error, isLoading } = useSWR(
    'stats',
    () => api.stats(),
    { refreshInterval: 30000 }
  );
  return { stats: data, error, isLoading };
}
