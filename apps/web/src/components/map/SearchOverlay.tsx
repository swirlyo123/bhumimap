'use client';
import { useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useSearch, type SearchResult } from '@/hooks/useSearch';
import { formatArea } from '@/lib/utils';
import { getLandTypeColor } from '@/lib/mapbox';

interface Props {
  onSelectParcel: (lng: number, lat: number, id?: string) => void;
}

export function SearchOverlay({ onSelectParcel }: Props) {
  const { query, results, isSearching, search, clear } = useSearch();
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = async (result: SearchResult) => {
    clear();
    inputRef.current?.blur();
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/api/parcels/${result.id}`
      );
      const parcel = await res.json();
      onSelectParcel(77.7117, 13.2482, result.id);
    } catch {
      onSelectParcel(77.7117, 13.2482, result.id);
    }
  };

  const showDropdown = isFocused && (results.length > 0 || isSearching || (query.length > 1));

  return (
    <div className="absolute top-4 left-4 z-20 w-80">
      <div className="relative">
        <div className={`glass rounded-xl border transition-colors ${isFocused ? 'border-accent-primary/40' : 'border-white/10'} shadow-lg`}>
          <div className="flex items-center gap-2 px-3 py-2.5">
            <Search size={15} className="text-text-muted shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => search(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 200)}
              placeholder="Search survey number, owner, village..."
              className="flex-1 bg-transparent text-sm text-white placeholder:text-text-muted outline-none"
            />
            {query && (
              <button onClick={clear} className="text-text-muted hover:text-white transition-colors">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {showDropdown && (
          <div className="absolute top-full left-0 right-0 mt-1 glass rounded-xl border border-white/10 shadow-xl overflow-hidden">
            {isSearching && (
              <div className="px-4 py-3 text-xs text-text-muted">Searching...</div>
            )}
            {!isSearching && results.length === 0 && query.length > 1 && (
              <div className="px-4 py-3 text-xs text-text-muted">No results for "{query}"</div>
            )}
            {results.map((r) => {
              const color = getLandTypeColor(r.land_type);
              return (
                <button
                  key={r.id}
                  onClick={() => handleSelect(r)}
                  className="w-full flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-0"
                >
                  <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: color }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-data text-sm font-medium text-white">Sy.No. {r.survey_number}</span>
                      <span className="text-xs text-text-muted">{r.village}</span>
                    </div>
                    {r.owner_name && (
                      <div className="text-xs text-text-secondary truncate mt-0.5">{r.owner_name}</div>
                    )}
                    {r.total_area_sqft && (
                      <div className="text-xs text-text-muted font-data mt-0.5">{formatArea(r.total_area_sqft)}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
