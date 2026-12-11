import type { GameLocation, Weather } from '../types/game';

class AmbientAudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private fireGain: GainNode | null = null;
  private muted = false;
  private musicEnabled = true;

  private birdTimer: number | null = null;
  private musicTimer: number | null = null;
  private currentLocation: GameLocation = 'room';
  private currentWeather: Weather = 'Ensolarado';
  private hasFireplace = false;
  private fireplaceOn = false;

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.45;
    this.masterGain.connect(this.ctx.destination);

    this.setupNoiseNodes();
    this.startBirdLoop();
    this.startMusicLoop();
    this.updateMix();
  }

  private setupNoiseNodes() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
    }

    // Rain node
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = buffer;
    rainSrc.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1100;
    rainFilter.Q.value = 0.6;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    rainSrc.start();

    // Fireplace crackle node
    const fireSrc = this.ctx.createBufferSource();
    fireSrc.buffer = buffer;
    fireSrc.loop = true;
    const fireFilter = this.ctx.createBiquadFilter();
    fireFilter.type = 'lowpass';
    fireFilter.frequency.value = 420;
    this.fireGain = this.ctx.createGain();
    this.fireGain.gain.value = 0;
    fireSrc.connect(fireFilter);
    fireFilter.connect(this.fireGain);
    this.fireGain.connect(this.masterGain);
    fireSrc.start();
  }

  private startBirdLoop() {
    if (this.birdTimer) window.clearInterval(this.birdTimer);
    this.birdTimer = window.setInterval(() => {
      if (
        !this.ctx ||
        !this.masterGain ||
        this.muted ||
        this.currentLocation !== 'town' ||
        this.currentWeather === 'Chuvoso'
      ) {
        return;
      }
      if (Math.random() > 0.55) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const baseFreq = 1800 + Math.random() * 900;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.28, now + 0.07);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.14);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.17);
    }, 1800);
  }

  private startMusicLoop() {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    // Gentle cozy indie pentatonic notes
    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    let step = 0;
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.masterGain || this.muted || !this.musicEnabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const freq = notes[(step + Math.floor(Math.random() * 2)) % notes.length];
      step++;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.45);
    }, 1600);
  }

  updateEnvironment(
    location: GameLocation,
    weather: Weather,
    hasFireplace: boolean,
    fireplaceOn: boolean
  ) {
    this.currentLocation = location;
    this.currentWeather = weather;
    this.hasFireplace = hasFireplace;
    this.fireplaceOn = fireplaceOn;
    this.updateMix();
  }

  private updateMix() {
    if (!this.ctx || !this.rainGain || !this.fireGain) return;
    const now = this.ctx.currentTime;

    const rainTarget =
      this.currentWeather === 'Chuvoso'
        ? this.currentLocation === 'town'
          ? 0.24
          : 0.06 // muffled indoors
        : 0;
    this.rainGain.gain.setTargetAtTime(rainTarget, now, 0.4);

    const fireTarget =
      this.currentLocation === 'room' && this.hasFireplace && this.fireplaceOn
        ? 0.22
        : 0;
    this.fireGain.gain.setTargetAtTime(fireTarget, now, 0.3);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, this.ctx.currentTime, 0.1);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
  }

  /** Classic crisp 16-bit two-tone coin chime when earning money */
  playCoinSound() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.075); // E6

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Cozy two-tone apartment doorbell chime (E5 -> C5) */
  playDoorbellSound() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const playNote = (freq: number, startOffset: number, dur: number) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.22, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.02);
    };

    playNote(659.25, 0, 0.35); // E5
    playNote(523.25, 0.28, 0.55); // C5
  }
}

export const audioService = new AmbientAudioService();
