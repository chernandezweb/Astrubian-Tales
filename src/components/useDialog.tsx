import React, { useCallback, useRef, useState } from 'react';

// In-game replacement for window.confirm / window.prompt.
//
// Native dialogs break immersion, look broken on mobile, and skip all of our
// theme styling. This hook exposes Promise-returning `confirm` and `prompt`
// helpers plus the JSX element to render at the bottom of the app.

interface DialogRequest {
  kind: 'confirm' | 'prompt' | 'alert';
  title?: string;
  message: string;
  defaultValue?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface PendingDialog {
  req: DialogRequest;
  resolve: (v: boolean | string | null) => void;
}

export interface UseDialogResult {
  confirm: (
    message: string,
    opts?: Omit<DialogRequest, 'kind' | 'message'>,
  ) => Promise<boolean>;
  prompt: (
    message: string,
    defaultValue?: string,
    opts?: Omit<DialogRequest, 'kind' | 'message' | 'defaultValue'>,
  ) => Promise<string | null>;
  /** Themed in-game replacement for window.alert. Resolves when the user dismisses. */
  alert: (
    message: string,
    opts?: Omit<DialogRequest, 'kind' | 'message'>,
  ) => Promise<void>;
  dialogElement: React.ReactNode;
}

export function useDialog(): UseDialogResult {
  const [pending, setPending] = useState<PendingDialog | null>(null);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const confirm = useCallback(
    (message: string, opts?: Omit<DialogRequest, 'kind' | 'message'>): Promise<boolean> =>
      new Promise(resolve => {
        setInputValue('');
        setPending({
          req: { kind: 'confirm', message, ...opts },
          resolve: v => resolve(v === true),
        });
      }),
    [],
  );

  const alert = useCallback(
    (message: string, opts?: Omit<DialogRequest, 'kind' | 'message'>): Promise<void> =>
      new Promise<void>(resolve => {
        setInputValue('');
        setPending({
          req: { kind: 'alert', message, ...opts },
          resolve: () => resolve(),
        });
      }),
    [],
  );

  const prompt = useCallback(
    (
      message: string,
      defaultValue: string = '',
      opts?: Omit<DialogRequest, 'kind' | 'message' | 'defaultValue'>,
    ): Promise<string | null> =>
      new Promise(resolve => {
        setInputValue(defaultValue);
        setPending({
          req: { kind: 'prompt', message, defaultValue, ...opts },
          resolve: v => resolve(typeof v === 'string' ? v : null),
        });
        // Focus on next tick so the input is mounted.
        setTimeout(() => inputRef.current?.focus(), 0);
      }),
    [],
  );

  const handleResolve = (v: boolean | string | null) => {
    if (!pending) return;
    pending.resolve(v);
    setPending(null);
  };

  const dialogElement = pending ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={pending.req.title || (pending.req.kind === 'confirm' ? 'Confirm' : 'Input required')}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 9500,
      }}
      onClick={() => {
        if (pending.req.kind === 'alert') return handleResolve(true);
        handleResolve(pending.req.kind === 'confirm' ? false : null);
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        if (pending.req.kind === 'alert') return handleResolve(true);
        handleResolve(pending.req.kind === 'confirm' ? false : null);
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#0f172a',
          color: '#e2e8f0',
          padding: 22,
          borderRadius: 10,
          width: 420,
          maxWidth: '94vw',
          border: '1px solid #334155',
        }}
      >
        {pending.req.title && (
          <h3 style={{ margin: '0 0 10px 0', fontSize: 16 }}>{pending.req.title}</h3>
        )}
        <div style={{ marginBottom: 14, fontSize: 14, whiteSpace: 'pre-wrap' }}>
          {pending.req.message}
        </div>
        {pending.req.kind === 'prompt' && (
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleResolve(inputValue);
              }
            }}
            style={{
              width: '100%',
              padding: '8px 10px',
              background: '#0b1220',
              color: '#e2e8f0',
              border: '1px solid #334155',
              borderRadius: 6,
              fontSize: 14,
              marginBottom: 14,
              boxSizing: 'border-box',
            }}
            aria-label={pending.req.message}
          />
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          {pending.req.kind !== 'alert' && (
            <button
              onClick={() => handleResolve(pending.req.kind === 'confirm' ? false : null)}
              style={{
                padding: '6px 14px',
                background: 'transparent',
                color: '#cbd5e1',
                border: '1px solid #475569',
                borderRadius: 6,
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              {pending.req.cancelLabel || 'Cancel'}
            </button>
          )}
          <button
            onClick={() => {
              if (pending.req.kind === 'alert') return handleResolve(true);
              return handleResolve(pending.req.kind === 'confirm' ? true : inputValue);
            }}
            autoFocus={pending.req.kind === 'confirm' || pending.req.kind === 'alert'}
            style={{
              padding: '6px 14px',
              background: pending.req.destructive ? '#b91c1c' : '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            {pending.req.confirmLabel || (pending.req.kind === 'prompt' ? 'Save' : 'OK')}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return { confirm, prompt, alert, dialogElement };
}
