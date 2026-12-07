import React, { useState, useCallback, useEffect, useRef } from 'react';
import { isMusicPlaying } from '../game/Audio';

interface MusicWidgetProps {
  musicVolume: number;
  soundEnabled: boolean;
  onVolumeChange: (v: number) => void;
  onToggleMute: (muted: boolean) => void;
}

/** Lightweight mobile breakpoint hook. */
function useIsMobile(breakpoint = 768) {
  const [mobile, setMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= breakpoint : false,
  );
  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const handler = (e: MediaQueryListEvent) => setMobile(e.matches);
    mql.addEventListener('change', handler);
    setMobile(mql.matches);
    return () => mql.removeEventListener('change', handler);
  }, [breakpoint]);
  return mobile;
}

const MusicWidget: React.FC<MusicWidgetProps> = ({
  musicVolume,
  soundEnabled,
  onVolumeChange,
  onToggleMute,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [audioStarted, setAudioStarted] = useState(() => isMusicPlaying());
  const pollRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const isMobile = useIsMobile();

  // Poll briefly until the audio actually starts (browser gesture requirement).
  useEffect(() => {
    if (audioStarted) return;
    pollRef.current = setInterval(() => {
      if (isMusicPlaying()) {
        setAudioStarted(true);
        clearInterval(pollRef.current);
      }
    }, 300);
    return () => clearInterval(pollRef.current);
  }, [audioStarted]);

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

  const needsGesture = soundEnabled && !audioStarted;

  // On mobile: toggle expanded on tap (no hover). On desktop: hover.
  const handleClick = useCallback(() => {
    if (isMobile) setExpanded(v => !v);
  }, [isMobile]);

  // ── Position styles ──────────────────────────────────────────────
  // Both desktop and mobile: fixed bottom-right floating pill (below TacticalArena 5000 & modals 9000).
  const positionStyle: React.CSSProperties = isMobile
    ? { position: 'fixed', bottom: 12, right: 12, zIndex: 500 }
    : { position: 'fixed', bottom: 16, right: 16, zIndex: 500 };

  return (
    <div
      style={{
        ...positionStyle,
        display: 'flex',
        alignItems: 'center',
        gap: 0,
        background: 'rgba(15, 23, 42, 0.82)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: `1px solid ${needsGesture ? 'rgba(245,158,11,0.55)' : 'rgba(100,116,139,0.35)'}`,
        borderRadius: 40,
        padding: expanded ? '4px 12px 4px 8px' : '4px 8px',
        boxShadow: needsGesture
          ? '0 4px 24px rgba(0,0,0,0.45), 0 0 12px rgba(245,158,11,0.25)'
          : '0 2px 12px rgba(0,0,0,0.4)',
        transition: 'padding 0.25s ease, border-color 0.25s ease, opacity 0.25s ease',
        cursor: needsGesture ? 'pointer' : 'default',
        userSelect: 'none',
        animation: needsGesture ? 'music-widget-pulse 2s ease-in-out infinite' : 'none',
      }}
      onClick={handleClick}
      onMouseEnter={isMobile ? undefined : () => setExpanded(true)}
      onMouseLeave={isMobile ? undefined : () => setExpanded(false)}
    >
      {needsGesture && (
        <style>{`
          @keyframes music-widget-pulse {
            0%, 100% { transform: scale(1); opacity: 0.92; }
            50% { transform: scale(1.06); opacity: 1; }
          }
          @media (prefers-reduced-motion: reduce) {
            @keyframes music-widget-pulse {
              0%, 100% { transform: none; opacity: 1; }
            }
          }
        `}</style>
      )}

      {/* Mute / unmute button */}
      <button
        onClick={e => { e.stopPropagation(); handleToggle(); }}
        aria-label={soundEnabled ? 'Mute music' : 'Unmute music'}
        title={soundEnabled ? 'Mute' : 'Unmute'}
        style={{
          background: 'none',
          border: 'none',
          fontSize: isMobile ? 16 : 20,
          cursor: 'pointer',
          padding: '2px 4px',
          lineHeight: 1,
          filter: soundEnabled ? 'none' : 'grayscale(1)',
          transition: 'filter 0.2s',
        }}
      >
        {needsGesture ? '▶' : icon}
      </button>

      {/* "Click to play" hint before first gesture — desktop only */}
      {needsGesture && !expanded && !isMobile && (
        <span
          style={{
            fontSize: 11,
            color: '#f59e0b',
            whiteSpace: 'nowrap',
            marginLeft: 2,
            fontWeight: 600,
            letterSpacing: 0.3,
          }}
        >
          Click to play
        </span>
      )}

      {/* Expandable slider — rendered only when expanded so it never overflows viewport or traps focus */}
      {expanded && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginLeft: 4,
          }}
        >
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={musicVolume}
            onChange={e => onVolumeChange(parseFloat(e.target.value))}
            onClick={e => e.stopPropagation()}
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
      )}
    </div>
  );
};

export default React.memo(MusicWidget);
