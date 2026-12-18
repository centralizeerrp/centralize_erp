import { ChevronDown, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface SearchableOption {
  value: string | number;
  label: string;
  sublabel?: string;
}

interface Props {
  options: SearchableOption[];
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  allowClear?: boolean;
  minWidth?: string;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  searchPlaceholder = 'Type to search...',
  emptyText = 'No matches found.',
  allowClear = false,
  minWidth = '240px',
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selected = options.find((o) => String(o.value) === String(value));

  const filtered = options.filter((o) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      o.label.toLowerCase().includes(q) ||
      (o.sublabel ?? '').toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  return (
    <div className="searchable-select" ref={rootRef} style={{ minWidth }}>
      <button
        type="button"
        className="searchable-trigger"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={selected ? '' : 'searchable-placeholder'}>
          {selected ? selected.label : placeholder}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          {allowClear && selected && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear selection"
              className="searchable-clear"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
                setQuery('');
              }}
            >
              <X size={13} />
            </span>
          )}
          <ChevronDown size={15} />
        </span>
      </button>

      {open && (
        <div className="searchable-popover">
          <div className="searchable-input-wrap">
            <Search size={14} />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="searchable-input"
            />
          </div>
          <div className="searchable-list">
            {filtered.map((opt) => {
              const active = String(opt.value) === String(value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={`searchable-option ${active ? 'active' : ''}`}
                  onClick={() => {
                    onChange(String(opt.value));
                    setQuery('');
                    setOpen(false);
                  }}
                >
                  <span>{opt.label}</span>
                  {opt.sublabel && (
                    <span className="searchable-sublabel">{opt.sublabel}</span>
                  )}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="searchable-empty">{emptyText}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
