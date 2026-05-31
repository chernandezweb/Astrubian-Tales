import React, { useRef, useState } from 'react';
import type { GameSettings, KeybindAction } from '../game/Polish';
import { DEFAULT_KEYBINDS, KEYBIND_LABELS, normaliseKeybindKey } from '../game/Polish';
import { downloadSaveBackup, importLocalStorageJson, wipeLocalSave } from '../game/SaveBackup';

interface SettingsPanelProps {
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
  /** Optional themed confirm() — falls back to window.confirm if not supplied. */
  onConfirm?: (message: string) => Promise<boolean>;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onChange, onClose, onConfirm }) => {
  const update = <K extends keyof GameSettings>(key: K, val: GameSettings[K]) => {
    onChange({ ...settings, [key]: val });
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const confirmDestructive = async (msg: string): Promise<boolean> => {
    if (onConfirm) return onConfirm(msg);
    return window.confirm(msg);
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const json = String(reader.result || '');
      const ok = await confirmDestructive('Importing will OVERWRITE every save key in this browser. A reload follows. Continue?');
      if (!ok) return;
      const result = importLocalStorageJson(json);
      if (!result.ok) {
        setSaveStatus(`❌ Import failed: ${result.errors.join('; ') || 'no keys'}`);
        return;
      }
      setSaveStatus(`✅ Imported ${result.imported} keys. Reloading…`);
      setTimeout(() => window.location.reload(), 900);
    };
    reader.readAsText(file);
  };

  const handleWipe = async () => {
    const ok = await confirmDestructive('PERMANENTLY wipe every Astrubian save in this browser? This cannot be undone. Export a backup first if unsure.');
    if (!ok) return;
    const count = wipeLocalSave();
    setSaveStatus(`🗑 Wiped ${count} keys. Reloading…`);
    setTimeout(() => window.location.reload(), 900);
  };

  return (
    <div
      role="dialog"
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 9000,
      }}
      onClick={onClose}
    >
      <div
        className="modal"
        onClick={e => e.stopPropagation()}
        style={{
          background: '#0f172a',
          color: '#e2e8f0',
          padding: 24,
          borderRadius: 12,
          width: 480,
          maxWidth: '92vw',
          maxHeight: '88vh',
          overflowY: 'auto',
          border: '1px solid #334155',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>⚙️ Settings</h2>
          <button onClick={onClose} style={btnSecondary}>✕</button>
        </div>

        <Section title="Audio">
          <Toggle label="Sound enabled" value={settings.soundEnabled} onChange={v => update('soundEnabled', v)} />
          <Slider label={`Music volume: ${Math.round(settings.musicVolume * 100)}%`} min={0} max={1} step={0.05} value={settings.musicVolume} onChange={v => update('musicVolume', v)} />
          <Slider label={`SFX volume: ${Math.round(settings.sfxVolume * 100)}%`} min={0} max={1} step={0.05} value={settings.sfxVolume} onChange={v => update('sfxVolume', v)} />
        </Section>

        <Section title="Display">
          <Toggle label="Show animations" value={settings.showAnimations} onChange={v => update('showAnimations', v)} />
          <Toggle label="Show combat numbers" value={settings.showCombatNumbers} onChange={v => update('showCombatNumbers', v)} />
          <Toggle label="Reduced motion" value={settings.reducedMotion} onChange={v => update('reducedMotion', v)} />
          <Slider label={`Tooltip delay: ${settings.combatTooltipDelayMs}ms`} min={0} max={1500} step={50} value={settings.combatTooltipDelayMs} onChange={v => update('combatTooltipDelayMs', v)} />
        </Section>

        <Section title="Accessibility">
          <Select
            label="Theme"
            options={[
              { value: 'dark', label: 'Dark (default)' },
              { value: 'dofus-day', label: 'Dofus Daytime (parchment & meadow)' },
            ]}
            value={settings.themeMode}
            onChange={v => update('themeMode', v as GameSettings['themeMode'])}
          />
          <Toggle label="High contrast" value={settings.highContrast} onChange={v => update('highContrast', v)} />
          <Select
            label="Font size"
            options={[
              { value: 'normal', label: 'Normal (16px)' },
              { value: 'large', label: 'Large (18px)' },
              { value: 'xlarge', label: 'Extra large (20px)' },
            ]}
            value={settings.fontScale}
            onChange={v => update('fontScale', v as GameSettings['fontScale'])}
          />
        </Section>

        <Section title="Game">
          <Slider label={`Auto-save every: ${settings.autoSaveSec}s`} min={10} max={120} step={5} value={settings.autoSaveSec} onChange={v => update('autoSaveSec', v)} />
          <Toggle label="Notifications enabled" value={settings.notificationsEnabled} onChange={v => update('notificationsEnabled', v)} />
          <Slider label={`Toast duration: ${settings.toastDurationMs}ms`} min={1000} max={8000} step={250} value={settings.toastDurationMs} onChange={v => update('toastDurationMs', v)} />
          <Select label="Default chat channel" options={[
            { value: 'world', label: '🌍 World' },
            { value: 'trade', label: '💰 Trade' },
            { value: 'recruitment', label: '📣 Recruitment' },
            { value: 'guild', label: '🛡️ Guild' },
          ]} value={settings.preferredChannel} onChange={v => update('preferredChannel', v as GameSettings['preferredChannel'])} />
          <Select label="Auto-sell threshold" options={[
            { value: 'off', label: '🚫 Off' },
            { value: 'common', label: '⚪ Common+' },
            { value: 'rare', label: '🟢 Rare+' },
            { value: 'epic', label: '🟣 Epic+' },
          ]} value={settings.autoSellRarity} onChange={v => update('autoSellRarity', v as GameSettings['autoSellRarity'])} />
          <Toggle label="Verbose dev logs (console)" value={settings.devLogsEnabled} onChange={v => update('devLogsEnabled', v)} />
        </Section>

        <Section title="Keybinds">
          <KeybindEditor
            keybinds={settings.keybinds}
            onChange={next => update('keybinds', next)}
          />
        </Section>

        <Section title="Save data">
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>
            Export a JSON snapshot of every Astrubian save key, import one back, or wipe local data.
            Import and Wipe both reload the page; export your save first if unsure.
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button onClick={() => { downloadSaveBackup(); setSaveStatus('💾 Save backup downloaded.'); }} style={btnPrimary}>
              💾 Export save
            </button>
            <button onClick={() => fileInputRef.current?.click()} style={btnSecondary}>
              📥 Import save…
            </button>
            <input
              type="file"
              ref={fileInputRef}
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) handleImportFile(file);
                e.target.value = '';
              }}
            />
            <button onClick={handleWipe} style={{ ...btnSecondary, color: '#f87171', borderColor: '#7f1d1d' }}>
              🗑 Wipe local save
            </button>
          </div>
          {saveStatus && (
            <div style={{ marginTop: 8, fontSize: 12, color: '#94a3b8' }}>{saveStatus}</div>
          )}
        </Section>
      </div>
    </div>
  );
};

const KeybindEditor: React.FC<{
  keybinds: GameSettings['keybinds'];
  onChange: (next: GameSettings['keybinds']) => void;
}> = ({ keybinds, onChange }) => {
  const [capturing, setCapturing] = useState<KeybindAction | null>(null);

  const handleKeyDown = (action: KeybindAction) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') {
      setCapturing(null);
      return;
    }
    const key = normaliseKeybindKey(e.key);
    if (!key) return;
    // Clear any other action that already uses this key, to prevent silent conflicts.
    const next: GameSettings['keybinds'] = { ...keybinds };
    for (const k of Object.keys(next) as KeybindAction[]) {
      if (k !== action && next[k] === key) next[k] = '';
    }
    next[action] = key;
    onChange(next);
    setCapturing(null);
  };

  const reset = () => onChange({ ...DEFAULT_KEYBINDS });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ fontSize: 12, opacity: 0.7 }}>
        Click a row, then press the key you want. Esc cancels. Keybinds don't fire while typing in inputs.
      </div>
      {(Object.keys(KEYBIND_LABELS) as KeybindAction[]).map(action => {
        const value = keybinds[action] || '—';
        const isCapturing = capturing === action;
        return (
          <div key={action} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: 13 }}>{KEYBIND_LABELS[action]}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                onClick={() => setCapturing(isCapturing ? null : action)}
                onKeyDown={isCapturing ? handleKeyDown(action) : undefined}
                aria-label={`Set keybind for ${KEYBIND_LABELS[action]}`}
                style={{
                  minWidth: 80,
                  padding: '4px 10px',
                  background: isCapturing ? '#1d4ed8' : '#1e293b',
                  color: '#e2e8f0',
                  border: '1px solid #334155',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontFamily: 'monospace',
                  fontSize: 13,
                }}
              >
                {isCapturing ? 'Press key...' : value}
              </button>
              <button
                onClick={() => {
                  const next: GameSettings['keybinds'] = { ...keybinds, [action]: '' };
                  onChange(next);
                }}
                aria-label={`Clear keybind for ${KEYBIND_LABELS[action]}`}
                style={{
                  padding: '4px 8px',
                  background: 'transparent',
                  color: '#f87171',
                  border: '1px solid #7f1d1d',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                Clear
              </button>
            </div>
          </div>
        );
      })}
      <button
        onClick={reset}
        style={{ alignSelf: 'flex-start', marginTop: 4, padding: '4px 10px', background: 'transparent', color: '#cbd5e1', border: '1px solid #475569', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
      >
        Reset to defaults
      </button>
    </div>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ marginBottom: 18 }}>
    <h3 style={{ fontSize: 14, opacity: 0.7, margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: 0.5 }}>{title}</h3>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{children}</div>
  </div>
);

const Toggle: React.FC<{ label: string; value: boolean; onChange: (v: boolean) => void }> = ({ label, value, onChange }) => (
  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
    <span>{label}</span>
    <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} />
  </label>
);

const Slider: React.FC<{ label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void }> = ({ label, min, max, step, value, onChange }) => (
  <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <span style={{ fontSize: 13 }}>{label}</span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))} />
  </label>
);

const Select: React.FC<{ label: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }> = ({ label, options, value, onChange }) => (
  <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <span style={{ fontSize: 13 }}>{label}</span>
    <select value={value} onChange={e => onChange(e.target.value)} style={{ padding: 6, background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', borderRadius: 4 }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </label>
);

const btnSecondary: React.CSSProperties = {
  background: 'transparent', color: '#cbd5e1', border: '1px solid #475569', borderRadius: 4, padding: '6px 10px', cursor: 'pointer'
};

const btnPrimary: React.CSSProperties = {
  background: '#2563eb', color: '#fff', border: '1px solid #2563eb', borderRadius: 4, padding: '6px 10px', cursor: 'pointer', fontWeight: 600,
};

export default React.memo(SettingsPanel);
