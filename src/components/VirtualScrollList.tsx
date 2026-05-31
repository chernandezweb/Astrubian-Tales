import React, { useCallback, useRef, useState } from 'react';

interface VirtualScrollListProps<T> {
  items: T[];
  /** Fixed pixel height for every row. */
  rowHeight: number;
  /** Pixel height of the visible viewport. */
  height: number | string;
  /** Extra rows rendered above/below the viewport to smooth scroll. */
  overscan?: number;
  /** Stable per-row key. */
  getKey: (item: T, index: number) => string | number;
  renderRow: (item: T, index: number) => React.ReactNode;
  emptyState?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Minimal fixed-row-height windowing component. No external dependencies.
 *
 * Renders only the rows currently visible (plus `overscan` above/below) so a
 * list of thousands of entries no longer pays the cost of thousands of DOM
 * nodes. Items are absolutely positioned inside a tall spacer div, which
 * keeps the scrollbar honest.
 */
export function VirtualScrollList<T>({
  items,
  rowHeight,
  height,
  overscan = 4,
  getKey,
  renderRow,
  emptyState,
  className,
  style,
}: VirtualScrollListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const onScroll = useCallback(() => {
    if (containerRef.current) setScrollTop(containerRef.current.scrollTop);
  }, []);

  if (items.length === 0) {
    return <div className={className} style={style}>{emptyState}</div>;
  }

  // Estimate viewport height for the math even if `height` is a CSS string.
  const numericHeight =
    typeof height === 'number'
      ? height
      : containerRef.current?.clientHeight || 400;

  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const visibleCount = Math.ceil(numericHeight / rowHeight) + overscan * 2;
  const endIndex = Math.min(items.length, startIndex + visibleCount);
  const totalHeight = items.length * rowHeight;
  const offsetY = startIndex * rowHeight;

  const slice = items.slice(startIndex, endIndex);

  return (
    <div
      ref={containerRef}
      onScroll={onScroll}
      className={className}
      style={{
        position: 'relative',
        height,
        overflowY: 'auto',
        ...style,
      }}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            top: offsetY,
            left: 0,
            right: 0,
          }}
        >
          {slice.map((item, i) => (
            <div
              key={getKey(item, startIndex + i)}
              style={{ height: rowHeight, boxSizing: 'border-box' }}
            >
              {renderRow(item, startIndex + i)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default VirtualScrollList;
