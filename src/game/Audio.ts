// Audio system - disabled/removed

export type SoundId = string;
export type MusicId = string;

export function playSfx(id: SoundId): void {}
export function playMusic(id: MusicId): void {}
export function stopMusic(): void {}
export function setGlobalMuted(muted: boolean): void {}
export function refreshAudioVolumes(): void {}
