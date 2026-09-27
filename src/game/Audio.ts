// Audio system — background music + SFX via the Web Audio API / HTMLAudioElement.
//
// The background music track is the bundled `astrubian-tales.mp3`.  It loops
// forever and respects the `soundEnabled` and `musicVolume` settings exposed
// in GameSettings.  Because browsers block auto-play before a user gesture we
// attach a one-shot `click` listener to resume the AudioContext / start the
// music on first interaction.

import bgMusicSrc from '../assets/astrubian-tales.mp3';

export type SoundId = string;
export type MusicId = string;

// ── internal state ──────────────────────────────────────────────────────────

let bgAudio: HTMLAudioElement | null = null;
let musicVolume = 0.1;
let muted = false;
let started = false;          // true once the user has interacted & music began
let pendingStart = false;     // true if we want music but haven't had a gesture yet
let wasPlayingBeforeHidden = false;

// Auto-pause background audio when tab is hidden to eliminate audio contention
// and prevent Chromium from keeping the tab at full priority while watching external video.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (bgAudio && !bgAudio.paused) {
        bgAudio.pause();
        wasPlayingBeforeHidden = true;
      }
    } else {
      if (wasPlayingBeforeHidden && !muted) {
        wasPlayingBeforeHidden = false;
        tryPlay();
      }
    }
  });
}

/** Try to start playback. Will silently no-op if the browser blocks it. */
function tryPlay() {
  if (!bgAudio) return;
  const p = bgAudio.play();
  if (p && typeof p.catch === 'function') {
    p.catch(() => {
      // Auto-play blocked – we'll retry on next user gesture.
      pendingStart = true;
    });
  }
}

/** One-shot listener that retries music after a user gesture. */
function onFirstInteraction() {
  if (pendingStart && bgAudio && bgAudio.paused && !muted) {
    tryPlay();
    pendingStart = false;
  }
  if (!bgAudio?.paused) {
    started = true;
  }
}

function ensureBgAudio() {
  if (bgAudio) return;
  bgAudio = new Audio(bgMusicSrc);
  bgAudio.loop = true;
  bgAudio.volume = muted ? 0 : musicVolume;
  // Listen for user interaction so we can resume if auto-play was blocked.
  const events = ['click', 'touchstart', 'keydown'] as const;
  const handler = () => {
    onFirstInteraction();
    // Keep listener alive until music actually starts.
    if (!bgAudio?.paused) {
      events.forEach(e => document.removeEventListener(e, handler, true));
    }
  };
  events.forEach(e => document.addEventListener(e, handler, { capture: true, passive: true }));
}

// ── public API (consumed by App.tsx) ────────────────────────────────────────

/** Start (or resume) the background music loop. */
export function playMusic(_id?: MusicId): void {
  ensureBgAudio();
  if (muted) {
    pendingStart = true;
    return;
  }
  if (bgAudio && bgAudio.paused) {
    tryPlay();
  }
}

/** Pause the background music. */
export function stopMusic(): void {
  if (bgAudio && !bgAudio.paused) {
    bgAudio.pause();
  }
  started = false;
  pendingStart = false;
  wasPlayingBeforeHidden = false;
}

/** Toggle global mute. When un-muting, resumes music if it was playing before. */
export function setGlobalMuted(m: boolean): void {
  muted = m;
  if (bgAudio) {
    bgAudio.volume = m ? 0 : musicVolume;
  }
  if (m) {
    stopMusic();
  } else {
    playMusic();
  }
}

/** Update volumes from GameSettings (called whenever settings change). */
export function refreshAudioVolumes(
  newMusicVolume: number = musicVolume,
  soundEnabled: boolean = !muted,
): void {
  musicVolume = Math.max(0, Math.min(1, newMusicVolume));
  const wasMuted = muted;
  muted = !soundEnabled;

  if (bgAudio) {
    bgAudio.volume = muted ? 0 : musicVolume;
  }

  // If sound was just enabled, start music.
  if (wasMuted && !muted) {
    playMusic();
  }
  // If sound was just disabled, stop music.
  if (!wasMuted && muted) {
    stopMusic();
  }
}

/** Placeholder for future SFX system. */
export function playSfx(_id: SoundId): void {
  // SFX not implemented yet — will add per-effect .mp3 files later.
}

/** Returns true when the background music is actively playing (not paused/blocked). */
export function isMusicPlaying(): boolean {
  return !!bgAudio && !bgAudio.paused;
}
