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
  private knockAudio: HTMLAudioElement | null = null;
  private knockLoopTimer: number | null = null;
  private knockLoopActive = false;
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
    // Original copyright-free Lo-Fi Chillhop progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7) at ~75 BPM
    const chords: number[][] = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ];
    const leadNotes: number[] = [523.25, 587.33, 659.25, 440.0, 392.0, 523.25, 493.88, 392.0];
    let step = 0;

    // 8th-note steps every 390ms (~77 BPM)
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.masterGain || this.muted || !this.musicEnabled) return;
      const now = this.ctx.currentTime;
      const beatInBar = step % 8;
      const chordIdx = Math.floor(step / 8) % chords.length;

      // 1. Warm Rhodes Lo-Fi Chord on beat 0 (and soft re-strum on beat 5)
      if (beatInBar === 0 || beatInBar === 5) {
        const chordFilter = this.ctx.createBiquadFilter();
        chordFilter.type = 'lowpass';
        chordFilter.frequency.value = 880;
        chordFilter.connect(this.masterGain);

        const chordVol = beatInBar === 0 ? 0.028 : 0.014;
        const dur = beatInBar === 0 ? 2.1 : 1.0;
        chords[chordIdx].forEach((freq, i) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = i % 2 === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.025);
          gain.gain.setValueAtTime(0.0001, now + i * 0.025);
          gain.gain.linearRampToValueAtTime(chordVol, now + i * 0.025 + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.025 + dur);
          osc.connect(gain);
          gain.connect(chordFilter);
          osc.start(now + i * 0.025);
          osc.stop(now + i * 0.025 + dur + 0.05);
        });
      }

      // 2. Soft Lo-Fi Kick (beats 0 and 3/4)
      if (beatInBar === 0 || beatInBar === 3 || beatInBar === 4) {
        const kOsc = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kOsc.type = 'sine';
        kOsc.frequency.setValueAtTime(105, now);
        kOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        kGain.gain.setValueAtTime(0.001, now);
        kGain.gain.linearRampToValueAtTime(beatInBar === 3 ? 0.05 : 0.09, now + 0.01);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        kOsc.connect(kGain);
        kGain.connect(this.masterGain);
        kOsc.start(now);
        kOsc.stop(now + 0.2);
      }

      // 3. Muffled Lo-Fi Snare / Rimshot (beats 2 and 6)
      if (beatInBar === 2 || beatInBar === 6) {
        const sOsc = this.ctx.createOscillator();
        const sGain = this.ctx.createGain();
        sOsc.type = 'triangle';
        sOsc.frequency.setValueAtTime(190, now);
        sOsc.frequency.exponentialRampToValueAtTime(95, now + 0.07);
        sGain.gain.setValueAtTime(0.001, now);
        sGain.gain.linearRampToValueAtTime(0.04, now + 0.008);
        sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        sOsc.connect(sGain);
        sGain.connect(this.masterGain);
        sOsc.start(now);
        sOsc.stop(now + 0.1);
      }

      // 4. Gentle Hi-hat tick on odd eighth-notes
      if (beatInBar % 2 === 1) {
        const hOsc = this.ctx.createOscillator();
        const hFilter = this.ctx.createBiquadFilter();
        const hGain = this.ctx.createGain();
        hOsc.type = 'square';
        hOsc.frequency.setValueAtTime(4200 + Math.random() * 600, now);
        hFilter.type = 'highpass';
        hFilter.frequency.value = 3500;
        hGain.gain.setValueAtTime(0.0001, now);
        hGain.gain.linearRampToValueAtTime(0.008, now + 0.004);
        hGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
        hOsc.connect(hFilter);
        hFilter.connect(hGain);
        hGain.connect(this.masterGain);
        hOsc.start(now);
        hOsc.stop(now + 0.04);
      }

      // 5. Occasional delicate lo-fi bell melody note
      if ((beatInBar === 1 || beatInBar === 4 || beatInBar === 7) && Math.random() < 0.65) {
        const mOsc = this.ctx.createOscillator();
        const mGain = this.ctx.createGain();
        mOsc.type = 'sine';
        const note = leadNotes[(step + chordIdx) % leadNotes.length];
        mOsc.frequency.setValueAtTime(note, now);
        mGain.gain.setValueAtTime(0.0001, now);
        mGain.gain.linearRampToValueAtTime(0.022, now + 0.04);
        mGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        mOsc.connect(mGain);
        mGain.connect(this.masterGain);
        mOsc.start(now);
        mOsc.stop(now + 0.9);
      }

      step++;
    }, 390);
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
    if (muted && this.knockAudio) {
      this.knockAudio.pause();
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

  /** Real recorded wooden door knock (/audio/door_knock.mp3) */
  private getKnockAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.knockAudio) {
      this.knockAudio = new Audio('/audio/door_knock.mp3');
      this.knockAudio.preload = 'auto';
      this.knockAudio.volume = 0.85;
    }
    return this.knockAudio;
  }

  playKnockSound() {
    if (this.muted) return;
    const audio = this.getKnockAudio();
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  /** Plays the door knock, waits a short pause after it ends, and repeats until stopped */
  startKnockLoop(pauseMs = 1500) {
    if (this.knockLoopActive) return;
    this.knockLoopActive = true;
    const audio = this.getKnockAudio();
    if (!audio) return;

    const scheduleNext = () => {
      if (!this.knockLoopActive) return;
      if (this.knockLoopTimer !== null) {
        window.clearTimeout(this.knockLoopTimer);
      }
      this.knockLoopTimer = window.setTimeout(() => {
        if (!this.knockLoopActive) return;
        playOnce();
      }, pauseMs);
    };

    const playOnce = () => {
      if (!this.knockLoopActive) return;
      if (this.muted) {
        scheduleNext();
        return;
      }
      audio.onended = scheduleNext;
      audio.currentTime = 0;
      audio.play().catch(() => {
        scheduleNext();
      });
    };

    playOnce();
  }

  stopKnockLoop() {
    this.knockLoopActive = false;
    if (this.knockLoopTimer !== null) {
      window.clearTimeout(this.knockLoopTimer);
      this.knockLoopTimer = null;
    }
    if (this.knockAudio) {
      this.knockAudio.onended = null;
      this.knockAudio.pause();
      this.knockAudio.currentTime = 0;
    }
  }

  /** Natural warm chicken cluck ("cóc-cóc-cóóó") */
  playChickenSound() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const cluck = (offset: number, baseFreq: number, peakFreq: number, dur: number) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(peakFreq, now + offset + dur * 0.28);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + offset + dur);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(920, now + offset);
      filter.Q.setValueAtTime(2.6, now + offset);

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.24, now + offset + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    };

    cluck(0, 310, 430, 0.075);
    cluck(0.11, 335, 465, 0.075);
    cluck(0.24, 290, 390, 0.14);
  }

  /** Crisp mechanical keystroke sound for the office coding task */
  playKeyClickSound(isError = false) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isError ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isError ? 210 : 1250, now);
    osc.frequency.exponentialRampToValueAtTime(isError ? 120 : 620, now + (isError ? 0.06 : 0.025));

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(isError ? 0.14 : 0.12, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isError ? 0.065 : 0.028));

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + (isError ? 0.07 : 0.032));
  }

  /** Playful happy dog bark ("woof-woof!") when petting Capitu or Megan */
  playDogBarkSound() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const bark = (offset: number, startFreq: number, endFreq: number) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + offset + 0.09);

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.2, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    };

    bark(0, 420, 240);
    bark(0.14, 480, 270);
  }

  /** Soft happy cat meow when petting Emma */
  playCatMeowSound() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.24);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  /** Soft rhythmic milking splash sound */
  playMilkSound() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.15);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /** Warm pop sound when picking up an egg */
  playEggSound() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.08);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }
}

export const audioService = new AmbientAudioService();
