// Audio system - lightweight HTMLAudio wrapper with global mute and per-channel
// volume. SFX are short and pooled; music is a single looping track per zone.

import { loadSettings } from './Polish';

export type SoundId =
  | 'click' | 'levelup' | 'craft' | 'critical' | 'death' | 'pickup'
  | 'spell_iop' | 'spell_cra' | 'spell_eni' | 'spell_sac' | 'spell_enu'
  | 'rare_drop' | 'quest_complete' | 'almanax_chime'
  | 'door_open' | 'coin' | 'whoosh';

export type MusicId =
  | 'astrub' | 'forest' | 'mines' | 'jelly' | 'frigost'
  | 'pandala' | 'sufokia' | 'zinit' | 'combat' | 'boss';

const SFX_POOL: Partial<Record<SoundId, HTMLAudioElement[]>> = {};
const MUSIC_CACHE: Partial<Record<MusicId, HTMLAudioElement>> = {};
const POOL_SIZE = 4;

let currentMusic: { id: MusicId; el: HTMLAudioElement } | null = null;

/** Map a sound id to a public asset URL. The user is expected to drop the
 *  matching audio files at /public/audio/<id>.mp3 (or .ogg). Until they do,
 *  the system silently no-ops. */
function urlForSound(id: SoundId): string {
  return `/audio/sfx/${id}.mp3`;
}

function urlForMusic(id: MusicId): string {
  return `/audio/music/${id}.mp3`;
}

function makeAudio(url: string, loop: boolean): HTMLAudioElement {
  const el = new Audio(url);
  el.preload = 'auto';
  el.loop = loop;
  // Failed loads are silenced; the rest of the game keeps working.
  el.addEventListener('error', () => {/* ignore missing-asset errors */});
  return el;
}

/** Play a one-shot sound effect respecting current settings. */
export function playSfx(id: SoundId): void {
  const settings = loadSettings();
  if (!settings.soundEnabled || settings.sfxVolume <= 0) return;
  let pool = SFX_POOL[id];
  if (!pool) {
    pool = Array.from({ length: POOL_SIZE }, () => makeAudio(urlForSound(id), false));
    SFX_POOL[id] = pool;
  }
  // Pick the first available (paused or ended) channel from the pool.
  const free = pool.find(a => a.paused || a.ended) || pool[0];
  free.volume = settings.sfxVolume;
  free.currentTime = 0;
  void free.play().catch(() => { /* autoplay-blocked or missing asset */ });
}

/** Cross-fade to a new music track. Same-id calls are a no-op. */
export function playMusic(id: MusicId): void {
  const settings = loadSettings();
  if (!settings.soundEnabled || settings.musicVolume <= 0) {
    stopMusic();
    return;
  }
  if (currentMusic && currentMusic.id === id) return;
  stopMusic();
  let el = MUSIC_CACHE[id];
  if (!el) {
    el = makeAudio(urlForMusic(id), true);
    MUSIC_CACHE[id] = el;
  }
  el.volume = settings.musicVolume;
  el.currentTime = 0;
  void el.play().catch(() => { /* autoplay-blocked */ });
  currentMusic = { id, el };
}

export function stopMusic(): void {
  if (!currentMusic) return;
  currentMusic.el.pause();
  currentMusic = null;
}

export function setGlobalMuted(muted: boolean): void {
  if (currentMusic) currentMusic.el.muted = muted;
  for (const pool of Object.values(SFX_POOL)) {
    if (!pool) continue;
    for (const a of pool) a.muted = muted;
  }
}

/** Refresh all currently-playing volumes after a settings change. */
export function refreshAudioVolumes(): void {
  const settings = loadSettings();
  if (currentMusic) {
    currentMusic.el.volume = settings.musicVolume;
  }
  for (const pool of Object.values(SFX_POOL)) {
    if (!pool) continue;
    for (const a of pool) a.volume = settings.sfxVolume;
  }
}
