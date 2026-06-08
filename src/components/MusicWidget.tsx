import React, { useState, useCallback } from 'react';

interface MusicWidgetProps {
  musicVolume: number;
  soundEnabled: boolean;
  onVolumeChange: (v: number) => void;
  onToggleMute: (muted: boolean) => void;
}

/**
 * Tiny floating music control — always visible in the bottom-right corner.
 * Click the icon to mute/unmute. Hover or click the chevron to expand a
 * volume slider.
 */
const MusicWidget: React.FC<MusicWidgetProps> = ({
  musicVolume,
  soundEnabled,
  onVolumeChange,
  onToggleMute,
}) => {
  const [expanded, setExpanded] = useState(false);

  const icon = !soundEnabled || musicVolume === 0
    ? '🔇'
    : musicVolume < 0.35
      ? '🔈'
      : musicVolume < 0.7
        ? '🔉'
        : '🔊';

  const handleToggle = useCallback(() => {
    onToggleMute(soundEnabled);
  }, [soundEnabled, onToggleMute]);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        gap: 0,
        // Glassmorphism pill
        background: 'rgba(15, 23, 42, 0.82)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(100, 116, 139, 0.35)',
        borderRadius: 40,
        padding: expanded ? '6px 14px 6px 10px' : '6px 10px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.45)',
        transition: 'all 0.25s ease',
        cursor: 'default',
        userSelect: 'none',
      }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {/* Mute / unmute button */}
      <button
        onClick={handleToggle}
        aria-label={soundEnabled ? 'Mute music' : 'Unmute music'}
        title={soundEnabled ? 'Mute' : 'Unmute'}
        style={{
          background: 'none',
          border: 'none',
          fontSize: 20,
          cursor: 'pointer',
          padding: '2px 4px',
          lineHeight: 1,
          filter: soundEnabled ? 'none' : 'grayscale(1)',
          transition: 'filter 0.2s',
        }}
      >
        {icon}
      </button>

      {/* Expandable slider */}
      <div
        style={{
          overflow: 'hidden',
          maxWidth: expanded ? 120 : 0,
          opacity: expanded ? 1 : 0,
          transition: 'max-width 0.3s ease, opacity 0.25s ease',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={musicVolume}
          onChange={e => onVolumeChange(parseFloat(e.target.value))}
          aria-label="Music volume"
          style={{
            width: 90,
            accentColor: '#f59e0b',
            cursor: 'pointer',
          }}
        />
        <span
          style={{
            fontSize: 11,
            color: '#94a3b8',
            minWidth: 28,
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {Math.round(musicVolume * 100)}%
        </span>
      </div>
    </div>
  );
};

export default React.memo(MusicWidget);
