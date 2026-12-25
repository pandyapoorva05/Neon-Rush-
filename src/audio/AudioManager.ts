import { useSettingsStore } from '../store/useSettingsStore';

const BASS_NOTES_HZ = [43.65, 43.65, 65.41, 43.65, 51.91, 51.91, 58.27, 48.99];
const ARP_NOTES_HZ = [
  174.61, 207.65, 261.63, 349.23, 261.63, 207.65, 174.61, 261.63,
  155.56, 196.0, 233.08, 311.13, 233.08, 196.0, 155.56, 233.08,
];

class NeonAudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;

  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private nextNoteTime = 0;
  private isUnlocked = false;
  private isRaceActive = false;
  private intensity = 0; // 0..1 difficulty intensity

  public unlock = (): void => {
    if (this.isUnlocked && this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;
      compressor.connect(ctx.destination);

      this.masterGain = ctx.createGain();
      this.masterGain.connect(compressor);

      this.musicGain = ctx.createGain();
      this.musicGain.connect(this.masterGain);

      this.sfxGain = ctx.createGain();
      this.sfxGain.connect(this.masterGain);

      this.engineGain = ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineGain.connect(this.masterGain);

      this.ambientGain = ctx.createGain();
      this.ambientGain.gain.value = 0.08;
      this.ambientGain.connect(this.masterGain);

      this.syncSettings();

      this.noiseBuffer = this.createNoiseBuffer(ctx);
      this.initAmbientHum(ctx);
      this.initEngineSynth(ctx);
      this.startMusicLoop(ctx);

      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      this.isUnlocked = true;
    } catch {
      // Ignore Web Audio errors on restricted devices
    }
  };

  public syncSettings(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const { muted, musicEnabled, sfxEnabled, musicVolume, sfxVolume } = useSettingsStore.getState();
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.88, now, 0.03);
    const raceMusicBoost = this.isRaceActive ? 0.36 + this.intensity * 0.1 : 0.28;
    this.musicGain.gain.setTargetAtTime(
      musicEnabled ? raceMusicBoost * musicVolume : 0,
      now,
      0.06
    );
    this.sfxGain.gain.setTargetAtTime(sfxEnabled ? 0.72 * sfxVolume : 0, now, 0.04);
  }

  public syncMute(_muted: boolean): void {
    this.syncSettings();
  }

  public setIntensity(progress: number): void {
    this.intensity = Math.max(0, Math.min(1, progress));
  }

  public setRaceActive(active: boolean): void {
    this.isRaceActive = active;
    if (!active) this.intensity = 0;
    if (!this.ctx || !this.engineGain) return;
    const now = this.ctx.currentTime;
    if (!active) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
    }
    this.syncSettings();
  }

  private canPlaySfx(): boolean {
    const s = useSettingsStore.getState();
    return Boolean(this.ctx && this.sfxGain && !s.muted && s.sfxEnabled && s.sfxVolume > 0);
  }

  public updateEngine(speedRatio: number, isBoosting: boolean, active: boolean): void {
    if (!this.ctx || !this.engineGain || !this.engineOsc1 || !this.engineOsc2 || !this.engineFilter) {
      return;
    }
    const { muted, sfxEnabled, sfxVolume } = useSettingsStore.getState();
    const now = this.ctx.currentTime;
    if (!active || !this.isRaceActive || muted || !sfxEnabled) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    const clamped = Math.max(0, Math.min(1.4, speedRatio));
    const baseFreq = 46 + clamped * 118 + (isBoosting ? 36 : 0);
    this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.995, now, 0.05);
    this.engineFilter.frequency.setTargetAtTime(
      230 + clamped * 1250 + (isBoosting ? 900 : 0),
      now,
      0.06
    );
    this.engineGain.gain.setTargetAtTime(
      (0.055 + clamped * 0.085 + (isBoosting ? 0.04 : 0)) * sfxVolume,
      now,
      0.06
    );
  }

  public playUiHover(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.045);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playUiClick(): void {
    this.unlock();
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.07);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playCountdown(isGo = false): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isGo ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(isGo ? 880 : 440, now);
    if (isGo) {
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.18);
    }
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.35 : 0.18));

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2400;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + (isGo ? 0.36 : 0.2));
  }

  public playNitroWhoosh(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.5;
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.28);
    filter.frequency.exponentialRampToValueAtTime(600, now + 0.6);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.65);
  }

  public playNearMiss(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.22);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playCrash(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.45);
    oscGain.gain.setValueAtTime(0.45, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.52);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.65);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.5, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.72);
  }

  public playGameOver(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [293.66, 233.08, 174.61];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.12;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t + 0.45);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1100;

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }

  public playStageUp(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [523.25, 783.99].forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playUnlock(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = this.ctx.currentTime;
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playOrbCollect(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.12);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playUltiActivate(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freqs = [220, 329.63, 440, 659.25];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      const t = now + idx * 0.035;
      osc.frequency.setValueAtTime(f * 0.75, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.32);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3200, t);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.5);
    });

    const sub = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.35);
    sGain.gain.setValueAtTime(0.32, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    sub.connect(sGain);
    sGain.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 0.4);
  }

  public playUltiExpire(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.28);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playRageSmash(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.22);
    oGain.gain.setValueAtTime(0.32, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(oGain);
    oGain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.27);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.26);
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private initAmbientHum(ctx: AudioContext): void {
    if (!this.ambientGain || !this.noiseBuffer) return;
    const drone = ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 55;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.25;
    drone.connect(droneGain);
    droneGain.connect(this.ambientGain);
    drone.start();

    const air = ctx.createBufferSource();
    air.buffer = this.noiseBuffer;
    air.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.2;
    air.connect(lp);
    lp.connect(airGain);
    airGain.connect(this.ambientGain);
    air.start();
  }

  private initEngineSynth(ctx: AudioContext): void {
    if (!this.engineGain) return;
    this.engineFilter = ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.Q.value = 3.2;
    this.engineFilter.frequency.value = 320;
    this.engineFilter.connect(this.engineGain);

    this.engineOsc1 = ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.value = 55;

    this.engineOsc2 = ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.value = 110;

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.5;

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(osc2Gain);
    osc2Gain.connect(this.engineFilter);

    this.engineOsc1.start();
    this.engineOsc2.start();
  }

  private startMusicLoop(ctx: AudioContext): void {
    const stepDuration = 60 / 124 / 4; // 124 BPM 16th note
    this.nextNoteTime = ctx.currentTime + 0.05;

    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
      while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
        this.scheduleStep(this.stepIndex, this.nextNoteTime);
        this.nextNoteTime += stepDuration;
        this.stepIndex = (this.stepIndex + 1) % 32;
      }
    }, 40);
  }

  private scheduleStep(step: number, time: number): void {
    if (!this.ctx || !this.musicGain) return;
    const { muted, musicEnabled, musicVolume } = useSettingsStore.getState();
    if (muted || !musicEnabled || musicVolume <= 0) return;

    const ctx = this.ctx;
    const intensity = this.isRaceActive ? this.intensity : 0;

    // Driving synthwave 16th bass — filter opens smoothly with difficulty intensity
    const barIdx = Math.floor(step / 4) % BASS_NOTES_HZ.length;
    const bassFreq = BASS_NOTES_HZ[barIdx] * (step % 2 === 1 ? 2 : 1);
    const bassOsc = ctx.createOscillator();
    const bassFilter = ctx.createBiquadFilter();
    const bassGain = ctx.createGain();

    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(bassFreq, time);
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(520 + intensity * 680, time);
    bassFilter.frequency.exponentialRampToValueAtTime(160 + intensity * 180, time + 0.11);

    bassGain.gain.setValueAtTime(0.24, time);
    bassGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.musicGain);
    bassOsc.start(time);
    bassOsc.stop(time + 0.13);

    // Kick on quarter notes
    if (step % 4 === 0) {
      const kick = ctx.createOscillator();
      const kGain = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(125, time);
      kick.frequency.exponentialRampToValueAtTime(38, time + 0.11);
      kGain.gain.setValueAtTime(0.42, time);
      kGain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
      kick.connect(kGain);
      kGain.connect(this.musicGain);
      kick.start(time);
      kick.stop(time + 0.15);
    }

    // Snare on 2 and 4
    if (step % 8 === 4 && this.noiseBuffer) {
      const snare = ctx.createBufferSource();
      snare.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 950;
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.18, time);
      sGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      snare.connect(hp);
      hp.connect(sGain);
      sGain.connect(this.musicGain);
      snare.start(time);
      snare.stop(time + 0.13);
    }

    // High-energy 16th hi-hats unlock above moderate difficulty
    if (intensity > 0.3 && step % 2 === 1 && this.noiseBuffer) {
      const hat = ctx.createBufferSource();
      hat.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5200;
      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.06 * intensity, time);
      hGain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
      hat.connect(hp);
      hp.connect(hGain);
      hGain.connect(this.musicGain);
      hat.start(time);
      hat.stop(time + 0.05);
    }

    // Shimmering arp (intensifies to 16th-note pulse at high difficulty)
    if (step % 2 === 0 || intensity > 0.65) {
      const arpFreq = ARP_NOTES_HZ[(step / (step % 2 === 0 ? 2 : 1)) % ARP_NOTES_HZ.length];
      const arp = ctx.createOscillator();
      const aGain = ctx.createGain();
      arp.type = intensity > 0.55 ? 'sawtooth' : 'triangle';
      arp.frequency.setValueAtTime(arpFreq * (intensity > 0.78 && step % 4 === 3 ? 2 : 1), time);
      aGain.gain.setValueAtTime(0.075 + intensity * 0.04, time);
      aGain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
      arp.connect(aGain);
      aGain.connect(this.musicGain);
      arp.start(time);
      arp.stop(time + 0.15);
    }
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.isUnlocked = false;
  }
}

export const audioManager = new NeonAudioManager();
