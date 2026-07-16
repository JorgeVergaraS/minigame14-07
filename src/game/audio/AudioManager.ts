export type AudioCue = 'music' | 'heart' | 'jump' | 'ending' | 'buttonmenu';

const SOURCES: Record<AudioCue, string> = {
  music: '/assets/audio/musica-principal.mp3',
  heart: '/assets/audio/recoger-corazon.mp3',
  jump: '/assets/audio/salto.mp3',
  ending: '/assets/audio/final.mp3',
  buttonmenu: '/assets/audio/buttonmenu.mp3',
};

class AudioManager {
  private enabled = localStorage.getItem('romantic-sound') !== 'off';
  private music?: HTMLAudioElement;

  isEnabled(): boolean { return this.enabled; }

  async enableAndStartMusic(): Promise<void> {
    this.enabled = true;
    localStorage.setItem('romantic-sound', 'on');
    await this.startMusic();
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    localStorage.setItem('romantic-sound', this.enabled ? 'on' : 'off');
    if (!this.enabled) this.music?.pause();
    else void this.startMusic();
    return this.enabled;
  }

  async startMusic(): Promise<void> {
    if (!this.enabled) return;
    this.music ??= this.makeAudio('music', true, 0.26);
    try { await this.music.play(); } catch { /* El audio es opcional o requiere otra interacción. */ }
  }

  play(cue: Exclude<AudioCue, 'music'>, volume = 0.55): void {
    if (!this.enabled) return;
    const audio = this.makeAudio(cue, false, volume);
    void audio.play().catch(() => undefined);
  }

  private makeAudio(cue: AudioCue, loop: boolean, volume: number): HTMLAudioElement {
    const audio = new Audio(SOURCES[cue]);
    audio.loop = loop;
    audio.volume = volume;
    audio.preload = 'none';
    return audio;
  }
}

export const audioManager = new AudioManager();
