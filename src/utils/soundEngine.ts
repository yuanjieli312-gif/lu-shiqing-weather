/**
 * 原创 Web Audio 温柔八音盒 + 细腻雨声 + 全七幕手绘交互音效引擎
 * - 背景音乐与雨声默认关闭，仅在用户主动开启后播放
 * - 包含小猪鼻“哼唧”、木槌敲击、解气天气、扭蛋滚动与开启、盖章、拆信纸、星空星铃等全套轻柔音效
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isEnabled = false;
  private rainGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private melodyIndex = 0;

  private readonly melodyNotes: Array<{ freq: number; bass?: number; dur: number }> = [
    { freq: 523.25, bass: 261.63, dur: 0.75 },
    { freq: 659.25, dur: 0.75 },
    { freq: 783.99, dur: 0.75 },
    { freq: 987.77, dur: 1.05 },
    { freq: 880.0, bass: 220.0, dur: 0.75 },
    { freq: 783.99, dur: 0.75 },
    { freq: 659.25, dur: 1.2 },
    { freq: 587.33, bass: 293.66, dur: 0.75 },
    { freq: 659.25, dur: 0.75 },
    { freq: 783.99, dur: 0.75 },
    { freq: 659.25, dur: 0.9 },
    { freq: 523.25, bass: 196.0, dur: 0.75 },
    { freq: 587.33, dur: 0.75 },
    { freq: 523.25, dur: 1.5 },
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  public toggle(): boolean {
    if (this.isEnabled) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public start(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isEnabled = true;
    this.startRainAmbience(ctx);
    this.scheduleNextNote();
  }

  public stop(): void {
    this.isEnabled = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.rainGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.rainGain.gain.cancelScheduledValues(now);
      this.rainGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }
  }

  private startRainAmbience(ctx: AudioContext): void {
    if (this.rainGain) {
      const now = ctx.currentTime;
      this.rainGain.gain.cancelScheduledValues(now);
      this.rainGain.gain.linearRampToValueAtTime(0.032, now + 1.2);
      return;
    }
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1050;
    filter.Q.value = 0.65;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 1.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this.rainGain = gain;
  }

  private scheduleNextNote(): void {
    if (!this.isEnabled || !this.ctx) return;
    const step = this.melodyNotes[this.melodyIndex % this.melodyNotes.length];
    this.melodyIndex += 1;

    this.playMusicBoxTone(step.freq, 0.048, step.dur * 1.45);
    if (step.bass) {
      this.playMusicBoxTone(step.bass, 0.028, step.dur * 2.1);
    }

    this.musicTimer = window.setTimeout(() => {
      this.scheduleNextNote();
    }, step.dur * 1000);
  }

  private playMusicBoxTone(freq: number, volume: number, duration: number): void {
    if (!this.ctx || !this.isEnabled) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const shimmer = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(freq * 2, now);

    const shimmerGain = this.ctx.createGain();
    shimmerGain.gain.setValueAtTime(0.14, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    shimmer.start(now);
    osc.stop(now + duration + 0.05);
    shimmer.stop(now + duration + 0.05);
  }

  /** 小猪鼻子专属轻柔“哼唧”声 */
  public playSoftOink(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const triggerSyllable = (startOffset: number, baseFreq: number, peakFreq: number, dur: number, vol: number) => {
      const t0 = now + startOffset;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, t0);
      osc.frequency.exponentialRampToValueAtTime(peakFreq, t0 + dur * 0.58);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, t0 + dur);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(34, t0);
      lfoGain.gain.setValueAtTime(14, t0);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(640, t0);
      filter.frequency.exponentialRampToValueAtTime(920, t0 + dur * 0.6);
      filter.Q.value = 1.6;

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t0);
      lfo.start(t0);
      osc.stop(t0 + dur + 0.03);
      lfo.stop(t0 + dur + 0.03);
    };

    triggerSyllable(0, 235, 315, 0.085, 0.085);
    triggerSyllable(0.092, 290, 415, 0.095, 0.07);
  }

  public playEarWiggle(): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [520, 680].forEach((freq, i) => {
      if (!this.ctx) return;
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.06);
      gain.gain.setValueAtTime(0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  /** 第二幕：可爱木槌咚咚轻敲声 */
  public playGavelTap(): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      if (!this.ctx) return;
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.08);
      gain.gain.setValueAtTime(0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  /** 第三幕：闪电/冰霜/旋风柔和卡通音效 */
  public playWeatherEffect(kind: 'rain' | 'storm' | 'lightning' | 'snow' | 'tornado'): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (kind === 'lightning') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 800;
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (kind === 'snow') {
      [1046.5, 1318.5, 1567.98].forEach((f, i) => {
        if (!this.ctx) return;
        const t = now + i * 0.06;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.03, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.32);
      });
    } else if (kind === 'tornado') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.5);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    } else {
      this.playSoftBoing();
    }
  }

  /** 第五幕：清脆盖章声 */
  public playStamp(): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
    this.playPopHeart();
  }

  /** 第六幕：扭蛋机旋钮咔哒与小球滚动碰撞声 */
  public playGachaSpin(): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.11, 0.24, 0.38, 0.54, 0.72].forEach((offset, idx) => {
      if (!this.ctx) return;
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360 + idx * 55, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.06);
      gain.gain.setValueAtTime(0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  /** 传说扭蛋 / 集齐五颗爱心 / 星空高光治愈和弦 */
  public playMagicChime(): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.04, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.75);
    });
  }

  public playSoftClick(): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.07);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playPopHeart(): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    [587.33, 880, 1174.66].forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.036, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playSoftBoing(): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.22);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playPageFlip(): void {
    if (!this.isEnabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.18);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }
}

export const soundEngine = new SoundEngine();
