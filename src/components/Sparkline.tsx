import React from 'react';
import { loadHistory, priceTrend } from '../game/PriceHistory';

interface SparklineProps {
  itemId: string;
  width?: number;
  height?: number;
}

/**
 * Tiny inline-SVG sparkline. Reads price history straight from localStorage —
 * no React state, no library dependency. Renders nothing when there are fewer
 * than two samples (the player hasn't browsed the market enough yet).
 */
export const Sparkline: React.FC<SparklineProps> = ({ itemId, width = 60, height = 16 }) => {
  const history = loadHistory(itemId);
  if (history.length < 2) return null;
  const prices = history.map(h => h.p);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const step = width / (prices.length - 1);
  const points = prices
    .map((p, i) => `${(i * step).toFixed(1)},${(height - ((p - min) / range) * (height - 2) - 1).toFixed(1)}`)
    .join(' ');
  const trend = priceTrend(history);
  const stroke = trend === 'up' ? '#ef4444' : trend === 'down' ? '#22c55e' : '#a3a3a3';
  const latest = prices[prices.length - 1];
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ verticalAlign: 'middle', display: 'inline-block' }}
      aria-label={`Price history (${history.length} samples, latest ${latest.toLocaleString()}, trending ${trend})`}
    >
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth={1.25}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default React.memo(Sparkline);
