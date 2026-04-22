'use client';
import { useState, useCallback, useRef } from 'react';
import { api } from '@/lib/api';

export interface SearchResult {
  id: string;
  survey_number: string;
  village: string;
  owner_name: string | null;
  land_type: string | null;
  total_area_sqft: number | null;
}

export function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback((q: string) => {
    setQuery(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!q.trim()) { setResults([]); return; }

    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const data = await api.parcels.search(q) as SearchResult[];
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);
  }, []);

  const clear = useCallback(() => {
    setQuery('');
    setResults([]);
  }, []);

  return { query, results, isSearching, search, clear };
}
