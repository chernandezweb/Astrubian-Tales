import React from 'react';

interface ErrorBoundaryProps {
  /** Optional human label for the area being protected (e.g. tab name). */
  scope?: string;
  /** Optional custom fallback renderer. */
  fallback?: (error: Error, reset: () => void) => React.ReactNode;
  /** Optional callback invoked when an error is caught. */
  onError?: (error: Error, info: React.ErrorInfo) => void;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Lightweight ErrorBoundary used in two spots:
 *  - app-wide in main.tsx so a render crash doesn't blank the whole game
 *  - per-tab inside App.tsx so a busted panel can't take the inventory with it
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    if (this.props.onError) {
      try { this.props.onError(error, info); } catch { /* swallow */ }
    } else {
      console.error('[ErrorBoundary] caught', error, info.componentStack);
    }
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback(this.state.error, this.reset);
      return <DefaultFallback scope={this.props.scope} error={this.state.error} onReset={this.reset} />;
    }
    return this.props.children;
  }
}

const DefaultFallback: React.FC<{ scope?: string; error: Error; onReset: () => void }> = ({ scope, error, onReset }) => {
  const handleExportSave = () => {
    try {
      const payload: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        const v = localStorage.getItem(k);
        if (v !== null) payload[k] = v;
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `astrubian_save_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="alert"
      style={{
        margin: 16,
        padding: 16,
        background: '#1e293b',
        color: '#e2e8f0',
        border: '1px solid #b91c1c',
        borderRadius: 8,
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8, color: '#fca5a5' }}>
        Something broke{scope ? ` in “${scope}”` : ''}.
      </div>
      <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 12, fontFamily: 'monospace', whiteSpace: 'pre-wrap', maxHeight: 160, overflow: 'auto' }}>
        {error.message}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={onReset} style={btn('#2563eb')}>↻ Try again</button>
        <button onClick={() => window.location.reload()} style={btn('#475569')}>⟳ Reload page</button>
        <button onClick={handleExportSave} style={btn('#475569')}>💾 Export save backup</button>
      </div>
      <div style={{ marginTop: 10, fontSize: 11, opacity: 0.6 }}>
        Your save is on disk — refresh is safe. If the same panel keeps crashing, export your save and report the message above.
      </div>
    </div>
  );
};

const btn = (bg: string): React.CSSProperties => ({
  padding: '6px 12px',
  background: bg,
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 13,
});
