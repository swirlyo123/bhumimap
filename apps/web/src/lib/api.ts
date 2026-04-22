// In production (Vercel), API routes are relative. In dev, point to the local Express server.
const API_BASE =
  typeof window !== 'undefined'
    ? (process.env.NEXT_PUBLIC_API_URL ?? '')
    : '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = API_BASE ? `${API_BASE}${path}` : path;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  parcels: {
    list: (params?: Record<string, string | number | boolean>) => {
      const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
      return request<{ data: unknown[]; total: number; page: number; limit: number; pages: number }>(`/api/parcels${qs}`);
    },
    get: (id: string) => request<unknown>(`/api/parcels/${id}`),
    create: (body: unknown) => request<unknown>('/api/parcels', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => request<unknown>(`/api/parcels/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: string) => request<void>(`/api/parcels/${id}`, { method: 'DELETE' }),
    verify: (id: string) => request<unknown>(`/api/parcels/${id}/verify`, { method: 'POST' }),
    search: (q: string) => request<unknown[]>(`/api/parcels/search?q=${encodeURIComponent(q)}`),
    bbox: (n: number, s: number, e: number, w: number) =>
      request<unknown[]>(`/api/parcels/bbox?n=${n}&s=${s}&e=${e}&w=${w}`),
    point: (lat: number, lng: number) => request<unknown>(`/api/parcels/point?lat=${lat}&lng=${lng}`),
    stats: () => request<unknown>('/api/parcels/stats'),
  },
  uploads: {
    list: () => request<unknown[]>('/api/uploads'),
    get: (id: string) => request<unknown>(`/api/uploads/${id}`),
    upload: (formData: FormData) => {
      const url = API_BASE ? `${API_BASE}/api/uploads` : '/api/uploads';
      return fetch(url, { method: 'POST', body: formData }).then((r) => r.json());
    },
    process: (id: string) => request<unknown>(`/api/uploads/${id}/process`, { method: 'POST' }),
    approve: (id: string) => request<unknown>(`/api/uploads/${id}/approve`, { method: 'POST' }),
    delete: (id: string) => request<void>(`/api/uploads/${id}`, { method: 'DELETE' }),
  },
  stats: () => request<unknown>('/api/stats'),
};
