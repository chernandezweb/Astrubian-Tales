import React, { useEffect, useState } from 'react';
import type { ToastMessage } from '../game/Polish';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      className="toast-container"
      style={{
        position: 'fixed',
        top: 16,
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        zIndex: 9999,
        pointerEvents: 'none',
      }}
    >
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

interface ToastItemProps {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onDismiss }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const showT = setTimeout(() => setVisible(true), 30);
    const hideT = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onDismiss(toast.id), 220);
    }, toast.durationMs ?? 3000);
    return () => {
      clearTimeout(showT);
      clearTimeout(hideT);
    };
  }, [toast.id, toast.durationMs, onDismiss]);

  const colorMap: Record<string, string> = {
    success: '#22c55e',
    info: '#3b82f6',
    warning: '#f59e0b',
    error: '#ef4444',
  };
  const bg = colorMap[toast.severity] || '#3b82f6';

  return (
    <div
      style={{
        background: '#0f172a',
        color: '#e2e8f0',
        padding: '10px 14px',
        borderLeft: `4px solid ${bg}`,
        borderRadius: 6,
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
        minWidth: 240,
        maxWidth: 360,
        fontSize: 14,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateX(0)' : 'translateX(20px)',
        transition: 'all 0.2s ease',
        pointerEvents: 'auto',
        cursor: 'pointer',
      }}
      onClick={() => onDismiss(toast.id)}
    >
      {toast.iconEmoji && <span style={{ marginRight: 8 }}>{toast.iconEmoji}</span>}
      <strong style={{ display: 'block' }}>{toast.title}</strong>
      {toast.body && <span style={{ opacity: 0.85 }}>{toast.body}</span>}
    </div>
  );
};

export default React.memo(ToastContainer);
