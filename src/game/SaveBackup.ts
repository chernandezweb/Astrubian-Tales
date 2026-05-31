// Save export / import / wipe utilities.
//
// The game's source of truth is localStorage (Supabase is just for multiplayer
// presence and HDV). Dumping the whole localStorage as JSON gives the player a
// real backup, and restoring it brings everything — characters, settings,
// loadouts, wishlists, price history — back as it was.

export function exportLocalStorageJson(): string {
  const payload: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k) continue;
    const v = localStorage.getItem(k);
    if (v !== null) payload[k] = v;
  }
  return JSON.stringify(payload, null, 2);
}

export function downloadSaveBackup(filename?: string): void {
  try {
    const blob = new Blob([exportLocalStorageJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `astrubian_save_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  } catch { /* ignore */ }
}

export interface ImportResult {
  ok: boolean;
  imported: number;
  errors: string[];
}

export function importLocalStorageJson(json: string): ImportResult {
  try {
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, imported: 0, errors: ['Not a valid save file (expected JSON object).'] };
    }
    let imported = 0;
    const errors: string[] = [];
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v !== 'string') continue; // skip non-string values defensively
      try {
        localStorage.setItem(k, v);
        imported += 1;
      } catch (e) {
        errors.push(`Failed to write ${k}: ${(e as Error).message}`);
      }
    }
    return { ok: imported > 0, imported, errors };
  } catch (e) {
    return { ok: false, imported: 0, errors: [`Parse error: ${(e as Error).message}`] };
  }
}

/** Wipe every astrubian_* key plus the legacy 'dofus_*' settings. Returns the
 *  count of keys removed. Caller is responsible for reloading the page. */
export function wipeLocalSave(): number {
  const toDelete: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k) continue;
    if (k.startsWith('astrubian_') || k.startsWith('dofus_')) toDelete.push(k);
  }
  for (const k of toDelete) localStorage.removeItem(k);
  return toDelete.length;
}
