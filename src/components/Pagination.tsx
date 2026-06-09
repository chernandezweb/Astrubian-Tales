import React from 'react';

interface PaginationProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  totalLabel?: string;
}

const btnStyle = (active: boolean, enabled: boolean): React.CSSProperties => ({
  padding: '6px 12px',
  background: active ? 'var(--c-gold)' : 'rgba(255,255,255,0.04)',
  color: active ? '#000' : enabled ? '#fff' : 'rgba(255,255,255,0.3)',
  border: '1px solid var(--c-border)',
  borderRadius: '6px',
  fontSize: '0.75rem',
  fontWeight: 'bold',
  cursor: enabled ? 'pointer' : 'not-allowed',
  minWidth: '34px',
  textAlign: 'center',
});

/**
 * Compact paginator. Shows ‹ 1 … 4 5 6 … 12 › with the active page in gold.
 * Returns null when only one page exists so callers can drop it in
 * unconditionally without guarding.
 */
export const Pagination: React.FC<PaginationProps> = React.memo(({ page, pageCount, onChange, totalLabel }) => {
  if (pageCount <= 1) {
    if (totalLabel) {
      return (
        <div style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--c-text-muted)', marginTop: '8px' }}>
          {totalLabel}
        </div>
      );
    }
    return null;
  }

  const window = new Set<number>();
  window.add(0);
  window.add(pageCount - 1);
  for (let i = page - 1; i <= page + 1; i++) {
    if (i >= 0 && i < pageCount) window.add(i);
  }
  const sorted = [...window].sort((a, b) => a - b);

  const items: React.ReactNode[] = [];
  let prev = -1;
  for (const idx of sorted) {
    if (prev !== -1 && idx - prev > 1) {
      items.push(
        <span key={`gap-${idx}`} style={{ color: 'var(--c-text-muted)', padding: '0 4px' }}>…</span>
      );
    }
    items.push(
      <button
        key={idx}
        onClick={() => onChange(idx)}
        style={btnStyle(idx === page, true)}
      >
        {idx + 1}
      </button>
    );
    prev = idx;
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', alignItems: 'center', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <button
        onClick={() => onChange(Math.max(0, page - 1))}
        disabled={page === 0}
        style={btnStyle(false, page > 0)}
      >
        ‹ Prev
      </button>
      {items}
      <button
        onClick={() => onChange(Math.min(pageCount - 1, page + 1))}
        disabled={page >= pageCount - 1}
        style={btnStyle(false, page < pageCount - 1)}
      >
        Next ›
      </button>
      {totalLabel && (
        <span style={{ marginLeft: '8px', fontSize: '0.7rem', color: 'var(--c-text-muted)' }}>{totalLabel}</span>
      )}
    </div>
  );
});

Pagination.displayName = 'Pagination';
