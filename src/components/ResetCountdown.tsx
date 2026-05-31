import React, { useEffect, useState } from 'react';
import { formatCountdown, secondsUntilNextUtcMidnight } from '../game/Format';

interface ResetCountdownProps {
  label?: string;
  /** Compact pill style by default; pass `style` to override. */
  style?: React.CSSProperties;
  /** Optional title (tooltip) override. */
  title?: string;
}

/**
 * Self-ticking countdown to next UTC midnight. Used in the top toolbar so
 * players know when daily contracts / almanax / shop rotations reset.
 */
export const ResetCountdown: React.FC<ResetCountdownProps> = ({
  label = '🕐 Daily reset',
  style,
  title,
}) => {
  const [secs, setSecs] = useState(() => secondsUntilNextUtcMidnight());

  useEffect(() => {
    const tick = () => setSecs(secondsUntilNextUtcMidnight());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span
      title={title || 'Time remaining until daily reset (UTC midnight)'}
      aria-label={`${label}: ${formatCountdown(secs)} remaining`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 8px',
        borderRadius: 6,
        background: 'rgba(30,41,59,0.4)',
        border: '1px solid rgba(148,163,184,0.3)',
        color: '#cbd5e1',
        fontSize: '0.75rem',
        fontVariantNumeric: 'tabular-nums',
        ...style,
      }}
    >
      {label} <strong style={{ color: '#fbbf24' }}>{formatCountdown(secs)}</strong>
    </span>
  );
};

export default React.memo(ResetCountdown);
