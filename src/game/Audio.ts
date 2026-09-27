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
      stopBiomeAmbience();
    } else {
      if (wasPlayingBeforeHidden && !muted) {
        wasPlayingBeforeHidden = false;
        tryPlay();
      }
      if (!muted && currentBiome) {
        const savedBiome = currentBiome;
        currentBiome = null;
        setBiomeAmbience(savedBiome);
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
    stopBiomeAmbience();
  } else {
    playMusic();
    if (currentBiome) {
      const b = currentBiome;
      currentBiome = null;
      setBiomeAmbience(b);
    }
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
    if (currentBiome) {
      const b = currentBiome;
      currentBiome = null;
      setBiomeAmbience(b);
    }
  }
  // If sound was just disabled, stop music.
  if (!wasMuted && muted) {
    stopMusic();
    stopBiomeAmbience();
  }
}

// ── Web Audio API Procedural SFX Synthesizer (Ankama-Style Soundscape) ────────
let sfxCtx: AudioContext | null = null;

function getSfxContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sfxCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      sfxCtx = new AudioContextClass();
    }
  }
  if (sfxCtx && sfxCtx.state === 'suspended') {
    sfxCtx.resume().catch(() => {});
  }
  return sfxCtx;
}

/** Plays stylized procedural Ankama sound effects (swords, crits, kamas, magic, fanfare). */
export function playSfx(id: SoundId): void {
  if (muted || musicVolume <= 0) return;
  const ctx = getSfxContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(Math.min(0.4, musicVolume * 0.8), now);
  masterGain.connect(ctx.destination);

  try {
    switch (id) {
      case 'attack':
      case 'sword': {
        // Metallic blade slash
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
        gain.gain.setValueAtTime(0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }

      case 'crit': {
        // High crystalline anime critical impact
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(880, now);
        osc1.frequency.exponentialRampToValueAtTime(1760, now + 0.08);
        osc2.frequency.setValueAtTime(1320, now);
        osc2.frequency.exponentialRampToValueAtTime(2640, now + 0.14);
        gain.gain.setValueAtTime(0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(masterGain);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.22);
        osc2.stop(now + 0.22);
        break;
      }

      case 'hit':
      case 'damage': {
        // Crunchy physical impact thud
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.16);
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.16);
        break;
      }

      case 'heal': {
        // Eniripsa gentle restorative harp shimmer
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const noteTime = now + (i * 0.06);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, noteTime);
          gain.gain.setValueAtTime(0.5, noteTime);
          gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.28);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(noteTime);
          osc.stop(noteTime + 0.28);
        });
        break;
      }

      case 'kamas':
      case 'coin': {
        // Enutrof gold coin clink
        [1864.66, 2349.32].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + (i * 0.05);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.6, t);
          gain.gain.exponentialRampToValueAtTime(0.005, t + 0.18);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(t);
          osc.stop(t + 0.18);
        });
        break;
      }

      case 'levelup': {
        // Heroic Ankama level-up fanfare
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const noteTime = now + (idx * 0.08);
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, noteTime);
          gain.gain.setValueAtTime(0.8, noteTime);
          gain.gain.exponentialRampToValueAtTime(0.005, noteTime + (idx === 3 ? 0.6 : 0.22));
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(noteTime);
          osc.stop(noteTime + (idx === 3 ? 0.6 : 0.22));
        });
        break;
      }

      case 'craft': {
        // Blacksmith anvil strike
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
        gain.gain.setValueAtTime(0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      }

      case 'boss': {
        // Deep war horn / rumble
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.3);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.8);
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.8);
        break;
      }

      case 'death': {
        // Somber defeat tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.5);
        gain.gain.setValueAtTime(0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.5);
        break;
      }

      case 'click': {
        // Subtle wooden comic button click
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.04);
        break;
      }
    }
  } catch {
    // Graceful fallback if Web Audio is restricted
  }
}

/** Returns true when the background music is actively playing (not paused/blocked). */
export function isMusicPlaying(): boolean {
  return !!bgAudio && !bgAudio.paused;
}

// ── Web Audio Procedural Biome Ambience Generator (Ankama Worldscapes) ──────
let currentBiome: string | null = null;
let ambientMasterGain: GainNode | null = null;
let ambientNodes: { stop: () => void } | null = null;
let accentTimer: ReturnType<typeof setInterval> | null = null;
let noiseBufferCache: AudioBuffer | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

export function stopBiomeAmbience(): void {
  if (accentTimer) {
    clearInterval(accentTimer);
    accentTimer = null;
  }
  if (ambientNodes) {
    ambientNodes.stop();
    ambientNodes = null;
  }
  if (ambientMasterGain) {
    try {
      ambientMasterGain.disconnect();
    } catch {}
    ambientMasterGain = null;
  }
}

export function setBiomeAmbience(biomeId: string | null): void {
  if (currentBiome === biomeId && ambientNodes) {
    return;
  }
  currentBiome = biomeId;
  stopBiomeAmbience();

  if (!biomeId || muted || musicVolume <= 0) return;

  const ctx = getSfxContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const targetGain = Math.min(0.06, musicVolume * 0.35);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, now);
  masterGain.gain.linearRampToValueAtTime(targetGain, now + 1.2);
  masterGain.connect(ctx.destination);
  ambientMasterGain = masterGain;

  const cleanups: Array<() => void> = [];

  try {
    if (biomeId === 'astrub_forest' || biomeId === 'astrub_fields') {
      // Gentle wind breeze through foliage/wheat
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = biomeId === 'astrub_forest' ? 'bandpass' : 'lowpass';
      filter.frequency.setValueAtTime(biomeId === 'astrub_forest' ? 420 : 340, now);
      filter.Q.setValueAtTime(1.2, now);

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start(now);
      cleanups.push(() => {
        try { noise.stop(); noise.disconnect(); filter.disconnect(); } catch {}
      });

      // Periodic nature accents (birdsong or cicada flutter)
      accentTimer = setInterval(() => {
        if (muted || !ambientMasterGain || ctx.state !== 'running') return;
        try {
          const t = ctx.currentTime;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(2400, t);
          osc.frequency.exponentialRampToValueAtTime(2800, t + 0.08);
          osc.frequency.exponentialRampToValueAtTime(2200, t + 0.16);
          g.gain.setValueAtTime(0.02, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          osc.connect(g);
          g.connect(masterGain);
          osc.start(t);
          osc.stop(t + 0.22);
        } catch {}
      }, 7000);

    } else if (biomeId === 'frozen_peaks') {
      // Crisp icy mountain wind
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(680, now);
      filter.Q.setValueAtTime(2.2, now);

      // Low frequency oscillator for wind gust modulation
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.18, now);
      lfoGain.gain.setValueAtTime(220, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start(now);
      lfo.start(now);
      cleanups.push(() => {
        try { noise.stop(); lfo.stop(); noise.disconnect(); lfo.disconnect(); filter.disconnect(); } catch {}
      });

      // Periodic crystalline frost ping
      accentTimer = setInterval(() => {
        if (muted || !ambientMasterGain || ctx.state !== 'running') return;
        try {
          const t = ctx.currentTime;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(3200, t);
          g.gain.setValueAtTime(0.025, t);
          g.gain.exponentialRampToValueAtTime(0.0005, t + 0.6);
          osc.connect(g);
          g.connect(masterGain);
          osc.start(t);
          osc.stop(t + 0.6);
        } catch {}
      }, 8500);

    } else if (biomeId === 'astrub_mines') {
      // Subterranean resonance drone
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.03, now);

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(55, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(82.4, now);

      osc1.connect(droneGain);
      osc2.connect(droneGain);
      droneGain.connect(masterGain);
      osc1.start(now);
      osc2.start(now);
      cleanups.push(() => {
        try { osc1.stop(); osc2.stop(); osc1.disconnect(); osc2.disconnect(); droneGain.disconnect(); } catch {}
      });

      // Echoing water droplet drip
      accentTimer = setInterval(() => {
        if (muted || !ambientMasterGain || ctx.state !== 'running') return;
        try {
          const t = ctx.currentTime;
          const drop = ctx.createOscillator();
          const dropG = ctx.createGain();
          drop.type = 'sine';
          drop.frequency.setValueAtTime(1600, t);
          drop.frequency.exponentialRampToValueAtTime(950, t + 0.1);
          dropG.gain.setValueAtTime(0.03, t);
          dropG.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
          drop.connect(dropG);
          dropG.connect(masterGain);
          drop.start(t);
          drop.stop(t + 0.25);
        } catch {}
      }, 5500);

    } else if (biomeId === 'jelly_peninsula') {
      // Warm tidal shore breeze
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now);

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start(now);
      cleanups.push(() => {
        try { noise.stop(); noise.disconnect(); filter.disconnect(); } catch {}
      });

      // Soft gelatin bubble pop
      accentTimer = setInterval(() => {
        if (muted || !ambientMasterGain || ctx.state !== 'running') return;
        try {
          const t = ctx.currentTime;
          const pop = ctx.createOscillator();
          const popG = ctx.createGain();
          pop.type = 'sine';
          pop.frequency.setValueAtTime(320, t);
          pop.frequency.exponentialRampToValueAtTime(680, t + 0.08);
          popG.gain.setValueAtTime(0.03, t);
          popG.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
          pop.connect(popG);
          popG.connect(masterGain);
          pop.start(t);
          pop.stop(t + 0.1);
        } catch {}
      }, 5000);
    }
  } catch {}

  ambientNodes = {
    stop: () => {
      cleanups.forEach(fn => fn());
    }
  };
}
