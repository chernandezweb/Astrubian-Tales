// Audio system - Web Audio API procedural synthesizer
// plays chip-tunes and retro-RPG sound effects directly in the browser.
// No external MP3 files are required!

import { loadSettings } from './Polish';

export type SoundId =
  | 'click' | 'levelup' | 'craft' | 'critical' | 'death' | 'pickup'
  | 'spell_iop' | 'spell_cra' | 'spell_eni' | 'spell_sac' | 'spell_enu'
  | 'rare_drop' | 'quest_complete' | 'almanax_chime'
  | 'door_open' | 'coin' | 'whoosh';

export type MusicId =
  | 'astrub' | 'forest' | 'mines' | 'jelly' | 'frigost'
  | 'pandala' | 'sufokia' | 'zinit' | 'combat' | 'boss';

let audioCtx: AudioContext | null = null;
let sfxGainNode: GainNode | null = null;
let musicGainNode: GainNode | null = null;

let activeMusicId: MusicId | null = null;
let sequencerInterval: any = null;
let sequencerBpm = 100;
let sequencerStep = 0;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    // @ts-ignore
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function getSfxGain(): GainNode {
  const ctx = getAudioContext();
  if (!sfxGainNode) {
    sfxGainNode = ctx.createGain();
    sfxGainNode.connect(ctx.destination);
  }
  const settings = loadSettings();
  sfxGainNode.gain.value = settings.soundEnabled ? settings.sfxVolume : 0;
  return sfxGainNode;
}

function getMusicGain(): GainNode {
  const ctx = getAudioContext();
  if (!musicGainNode) {
    musicGainNode = ctx.createGain();
    musicGainNode.connect(ctx.destination);
  }
  const settings = loadSettings();
  musicGainNode.gain.value = settings.soundEnabled ? settings.musicVolume : 0;
  return musicGainNode;
}

/** Play a procedural sound effect respecting current settings. */
export function playSfx(id: SoundId): void {
  const settings = loadSettings();
  if (!settings.soundEnabled || settings.sfxVolume <= 0) return;

  try {
    const ctx = getAudioContext();
    const dest = getSfxGain();
    const now = ctx.currentTime;

    switch (id) {
      case 'click': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1000, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.05);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.06);
        break;
      }
      case 'levelup': {
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(dest);
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.25);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.3);
        });
        break;
      }
      case 'craft': {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(dest);
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(800, now);
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(1450, now);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.16);
        osc2.stop(now + 0.16);
        break;
      }
      case 'critical': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
        break;
      }
      case 'death': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.6);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);
        osc.start(now);
        osc.stop(now + 0.8);
        break;
      }
      case 'coin': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now);
        osc.frequency.setValueAtTime(1318.51, now + 0.08);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.35);
        break;
      }
      case 'pickup': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.11);
        break;
      }
      case 'spell_iop': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.2);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
        break;
      }
      case 'spell_cra': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      }
      case 'spell_eni': {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(dest);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.04);
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.04 + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.04 + 0.15);
          osc.start(now + idx * 0.04);
          osc.stop(now + idx * 0.04 + 0.2);
        });
        break;
      }
      case 'spell_sac': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      }
      case 'spell_enu': {
        const delays = [0, 0.05, 0.1, 0.15];
        delays.forEach((delay) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(dest);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1174.66, now + delay);
          gain.gain.setValueAtTime(0.15, now + delay);
          gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.08);
          osc.start(now + delay);
          osc.stop(now + delay + 0.1);
        });
        break;
      }
      case 'rare_drop': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2093.00, now);
        osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.4);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.6);
        break;
      }
      case 'quest_complete': {
        const notes = [261.63, 392.00, 523.25, 659.25];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(dest);
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
          osc.start(now);
          osc.stop(now + 0.6);
        });
        break;
      }
      case 'almanax_chime': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.7);
        break;
      }
      case 'door_open': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(280, now + 0.3);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.4);
        break;
      }
      case 'whoosh': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(dest);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.22);
        break;
      }
      default:
        break;
    }
  } catch (e) {
    console.warn('[Audio] playSfx failed:', e);
  }
}

function runSequencer() {
  if (!activeMusicId) return;
  try {
    const ctx = getAudioContext();
    const dest = getMusicGain();
    const settings = loadSettings();
    if (!settings.soundEnabled || settings.musicVolume <= 0) return;

    const now = ctx.currentTime;
    const stepDuration = 60 / sequencerBpm / 2; // eighth notes
    const beat = sequencerStep % 16;

    let melodyFreq = 0;
    let bassFreq = 0;
    let waveType: OscillatorType = 'sine';

    if (activeMusicId === 'astrub') {
      sequencerBpm = 90;
      waveType = 'sine';
      const scale = [261.63, 293.66, 329.63, 392.00, 440.00]; // C major pentatonic
      const pattern = [0, 2, 3, 4, 3, 2, 0, -1, 1, 3, 4, 3, 4, 3, 2, -1];
      const noteIdx = pattern[beat];
      if (noteIdx !== -1) melodyFreq = scale[noteIdx];
      if (beat === 0) bassFreq = 130.81; // C3
      if (beat === 8) bassFreq = 146.83; // D3
    } else if (activeMusicId === 'forest') {
      sequencerBpm = 80;
      waveType = 'sine';
      const scale = [349.23, 392.00, 440.00, 523.25, 587.33]; // F major pentatonic
      const pattern = [0, -1, -1, 2, -1, 3, -1, -1, 1, -1, -1, 4, -1, 3, -1, -1];
      const noteIdx = pattern[beat];
      if (noteIdx !== -1 && Math.random() < 0.8) melodyFreq = scale[noteIdx];
      if (beat === 0) bassFreq = 87.31; // F2
      if (beat === 8) bassFreq = 116.54; // A#2
    } else if (activeMusicId === 'mines') {
      sequencerBpm = 75;
      waveType = 'triangle';
      if (beat === 0) melodyFreq = 220.00; // A3
      if (beat === 6) melodyFreq = 261.63; // C4
      if (beat === 10) melodyFreq = 246.94; // B3
      if (beat === 0) bassFreq = 55.00; // A1
      if (beat === 8) bassFreq = 65.41; // C2
    } else if (activeMusicId === 'jelly') {
      sequencerBpm = 125;
      waveType = 'triangle';
      const scale = [261.63, 293.66, 311.13, 349.23, 392.00, 466.16]; // C minor pentatonic
      const pattern = [0, 4, 2, 5, 1, 4, 3, 5, 0, 4, 2, 5, 1, 4, 3, 5];
      melodyFreq = scale[pattern[beat]];
      if (beat % 4 === 0) bassFreq = 65.41; // C2
    } else if (activeMusicId === 'frigost') {
      sequencerBpm = 80;
      waveType = 'sine';
      const scale = [246.94, 277.18, 293.66, 329.63, 369.99]; // B minor pentatonic
      if (beat === 0) melodyFreq = scale[0];
      if (beat === 4) melodyFreq = scale[2];
      if (beat === 8) melodyFreq = scale[4];
      if (beat === 12) melodyFreq = scale[3];
      if (beat === 0) bassFreq = 61.74; // B1
    } else if (activeMusicId === 'pandala') {
      sequencerBpm = 95;
      waveType = 'sine';
      const scale = [220.00, 261.63, 293.66, 329.63, 392.00]; // A minor pentatonic
      const pattern = [0, -1, 1, 2, -1, 4, 3, -1, 2, -1, 3, 4, -1, 1, 0, -1];
      const noteIdx = pattern[beat];
      if (noteIdx !== -1) melodyFreq = scale[noteIdx];
      if (beat === 0) bassFreq = 110.00; // A2
      if (beat === 8) bassFreq = 130.81; // C3
    } else if (activeMusicId === 'sufokia') {
      sequencerBpm = 80;
      waveType = 'sine';
      if (beat % 6 === 0) melodyFreq = 523.25 + Math.random() * 200;
      if (beat === 0) bassFreq = 73.42; // D2
      if (beat === 8) bassFreq = 82.41; // E2
    } else if (activeMusicId === 'zinit') {
      sequencerBpm = 110;
      waveType = 'triangle';
      const scale = [233.08, 261.63, 277.18, 311.13, 349.23];
      const pattern = [0, 0, 2, 2, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0, -1, -1];
      const noteIdx = pattern[beat];
      if (noteIdx !== -1) melodyFreq = scale[noteIdx];
      if (beat % 4 === 0) bassFreq = 58.27; // A#1
    } else if (activeMusicId === 'combat') {
      sequencerBpm = 135;
      waveType = 'triangle';
      const pattern = [220, 220, 330, 220, 293, 220, 261, 220, 220, 220, 349, 220, 329, 220, 293, 261];
      melodyFreq = pattern[beat];
      if (beat % 2 === 0) bassFreq = 55.00; // A1
    } else if (activeMusicId === 'boss') {
      sequencerBpm = 140;
      waveType = 'sawtooth';
      const pattern = [110, 110, 165, 110, 155, 110, 146, 110, 110, 110, 196, 110, 165, 110, 220, 110];
      melodyFreq = pattern[beat];
      if (beat % 2 === 0) bassFreq = 55.00;
    }

    if (melodyFreq > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(dest);
      osc.type = waveType;
      osc.frequency.setValueAtTime(melodyFreq, now);
      const vol = waveType === 'sawtooth' ? 0.03 : 0.08;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration - 0.01);
      osc.start(now);
      osc.stop(now + stepDuration);
    }

    if (bassFreq > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(dest);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassFreq, now);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 2 - 0.01);
      osc.start(now);
      osc.stop(now + stepDuration * 2);
    }

    sequencerStep++;
  } catch (e) {
    console.warn('[Audio] Music loop error:', e);
  }
}

/** Cross-fade to a new music track. Same-id calls are a no-op. */
export function playMusic(id: MusicId): void {
  const settings = loadSettings();
  if (!settings.soundEnabled || settings.musicVolume <= 0) {
    stopMusic();
    return;
  }

  if (activeMusicId === id) return;
  stopMusic();

  activeMusicId = id;
  sequencerStep = 0;

  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
  } catch {}

  const bpm = id === 'jelly' ? 125 : id === 'combat' ? 135 : id === 'boss' ? 140 : 90;
  const intervalTime = (60 / bpm / 2) * 1000;
  sequencerInterval = setInterval(runSequencer, intervalTime);
}

export function stopMusic(): void {
  activeMusicId = null;
  if (sequencerInterval) {
    clearInterval(sequencerInterval);
    sequencerInterval = null;
  }
}

export function setGlobalMuted(muted: boolean): void {
  try {
    const ctx = getAudioContext();
    if (muted) {
      void ctx.suspend();
    } else {
      void ctx.resume();
    }
  } catch {}
}

/** Refresh all currently-playing volumes after a settings change. */
export function refreshAudioVolumes(): void {
  const settings = loadSettings();
  if (sfxGainNode) {
    sfxGainNode.gain.setValueAtTime(settings.soundEnabled ? settings.sfxVolume : 0, getAudioContext().currentTime);
  }
  if (musicGainNode) {
    musicGainNode.gain.setValueAtTime(settings.soundEnabled ? settings.musicVolume : 0, getAudioContext().currentTime);
  }
}
