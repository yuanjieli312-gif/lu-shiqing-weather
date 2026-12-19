/**
 * 原创 Web Audio 温柔八音盒 + 细腻雨声 + 全七幕手绘交互音效引擎 v2.0
 * - 背景音乐与雨声默认关闭，仅在用户主动开启后播放
 * - 包含小鸭子「嘎嘎」软萌叫声、雨洼水花、台灯拉绳开关、拍打小翅膀、乌云啵啵戳破、木槌、解气天气、扭蛋、盖章、翻页、星空星铃等全套轻柔音效
 */

export type LoftBgmTrackId = 'rainbox' | 'waltz' | 'lullaby';

export const BGM_TRACK_LABELS: Record<LoftBgmTrackId, string> = {
  rainbox: '雨夜八音盒',
  waltz: '暖阳华尔兹',
  lullaby: '星夜晚安曲',
};

const TRACK_ORDER: LoftBgmTrackId[] = ['rainbox', 'waltz', 'lullaby'];

type MelodyStep = { freq: number; bass?: number; harmony?: number; dur: number };

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isEnabled = false;
  private rainGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private melodyIndex = 0;
  private trackId: LoftBgmTrackId = 'rainbox';

  private readonly tracks: Record<LoftBgmTrackId, MelodyStep[]> = {
    rainbox: [
      { freq: 523.25, bass: 261.63, harmony: 392.0, dur: 0.78 },
      { freq: 659.25, dur: 0.72 },
      { freq: 783.99, dur: 0.76 },
      { freq: 987.77, harmony: 659.25, dur: 1.08 },
      { freq: 880.0, bass: 220.0, dur: 0.76 },
      { freq: 783.99, dur: 0.72 },
      { freq: 659.25, harmony: 523.25, dur: 1.24 },
      { freq: 587.33, bass: 293.66, dur: 0.75 },
      { freq: 659.25, dur: 0.74 },
      { freq: 783.99, dur: 0.76 },
      { freq: 659.25, harmony: 493.88, dur: 0.92 },
      { freq: 523.25, bass: 196.0, dur: 0.76 },
      { freq: 587.33, dur: 0.76 },
      { freq: 523.25, bass: 261.63, harmony: 392.0, dur: 1.55 },
    ],
    waltz: [
      { freq: 392.0, bass: 196.0, harmony: 493.88, dur: 0.56 },
      { freq: 493.88, dur: 0.5 },
      { freq: 587.33, dur: 0.54 },
      { freq: 783.99, bass: 246.94, harmony: 587.33, dur: 0.78 },
      { freq: 739.99, dur: 0.52 },
      { freq: 659.25, dur: 0.54 },
      { freq: 587.33, bass: 220.0, harmony: 440.0, dur: 0.8 },
      { freq: 523.25, dur: 0.5 },
      { freq: 587.33, dur: 0.5 },
      { freq: 659.25, bass: 196.0, harmony: 493.88, dur: 0.95 },
      { freq: 587.33, dur: 0.5 },
      { freq: 493.88, dur: 0.5 },
      { freq: 392.0, bass: 196.0, harmony: 587.33, dur: 1.15 },
    ],
    lullaby: [
      { freq: 349.23, bass: 174.61, harmony: 523.25, dur: 1.05 },
      { freq: 440.0, dur: 0.95 },
      { freq: 523.25, bass: 220.0, dur: 1.15 },
      { freq: 587.33, harmony: 349.23, dur: 1.25 },
      { freq: 523.25, dur: 1.05 },
      { freq: 440.0, bass: 196.0, dur: 0.95 },
      { freq: 392.0, harmony: 293.66, dur: 1.35 },
      { freq: 440.0, dur: 0.95 },
      { freq: 523.25, bass: 174.61, harmony: 349.23, dur: 1.15 },
      { freq: 349.23, bass: 174.61, harmony: 440.0, dur: 1.75 },
    ],
  };

  public getTrack(): LoftBgmTrackId {
    return this.trackId;
  }

  public setTrack(nextTrack: LoftBgmTrackId, autoPlay = true): { id: LoftBgmTrackId; label: string } {
    this.trackId = nextTrack;
    this.melodyIndex = 0;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (autoPlay && !this.isEnabled) {
      this.start();
    } else if (this.isEnabled) {
      this.scheduleNextNote();
    }
    return { id: nextTrack, label: BGM_TRACK_LABELS[nextTrack] };
  }

  public cycleTrack(): { id: LoftBgmTrackId; label: string } {
    const idx = TRACK_ORDER.indexOf(this.trackId);
    const next = TRACK_ORDER[(idx + 1) % TRACK_ORDER.length];
    return this.setTrack(next, true);
  }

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
      this.rainGain.gain.linearRampToValueAtTime(0.03, now + 1.2);
      return;
    }
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.036 * white) / 1.036;
      lastOut = data[i];
      data[i] *= 2.3;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1120;
    filter.Q.value = 0.72;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 1.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this.rainGain = gain;
  }

  private scheduleNextNote(): void {
    if (!this.isEnabled || !this.ctx) return;
    const melody = this.tracks[this.trackId];
    const step = melody[this.melodyIndex % melody.length];
    this.melodyIndex += 1;

    this.playMusicBoxTone(step.freq, 0.044, step.dur * 1.55);
    if (step.bass) {
      this.playMusicBoxTone(step.bass, 0.024, step.dur * 2.2);
    }
    if (step.harmony) {
      this.playMusicBoxTone(step.harmony, 0.018, step.dur * 1.7);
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
    shimmerGain.gain.setValueAtTime(0.12, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.022);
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

  /** 小鸭子「嘎嘎」专属软萌双音节叫声（温暖共振峰滤波，不刺耳超可爱） */
  public playSoftQuack(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const triggerQuack = (offset: number, fStart: number, fPeak: number, fEnd: number, dur: number, vol: number) => {
      const t0 = now + offset;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const nasalFilter = ctx.createBiquadFilter();
      const warmthFilter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      // 柔和锯齿波 + 三角波形成嫩黄小鸭的清亮鼻腔共鸣
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(fStart, t0);
      osc.frequency.exponentialRampToValueAtTime(fPeak, t0 + dur * 0.28);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);

      sub.type = 'triangle';
      sub.frequency.setValueAtTime(fStart * 0.5, t0);
      sub.frequency.exponentialRampToValueAtTime(fEnd * 0.5, t0 + dur);

      // 小鸭“嘎”的标志性共振峰扫频
      nasalFilter.type = 'bandpass';
      nasalFilter.frequency.setValueAtTime(1450, t0);
      nasalFilter.frequency.exponentialRampToValueAtTime(1920, t0 + dur * 0.35);
      nasalFilter.frequency.exponentialRampToValueAtTime(1180, t0 + dur);
      nasalFilter.Q.value = 3.2;

      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.setValueAtTime(2400, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(vol * 0.55, t0 + dur * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      const subGain = ctx.createGain();
      subGain.gain.value = 0.28;

      osc.connect(nasalFilter);
      sub.connect(subGain);
      subGain.connect(nasalFilter);
      nasalFilter.connect(warmthFilter);
      warmthFilter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t0);
      sub.start(t0);
      osc.stop(t0 + dur + 0.025);
      sub.stop(t0 + dur + 0.025);
    };

    // 软糯双音节：“嘎-嘎！”
    triggerQuack(0, 560, 720, 480, 0.095, 0.088);
    triggerQuack(0.105, 610, 790, 520, 0.105, 0.078);
  }

  /** 小鸭子害羞拍打小翅膀 + 呆毛抖动软音 */
  public playWingFlap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [540, 710, 620].forEach((freq, i) => {
      const t = now + i * 0.068;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.055);
      gain.gain.setValueAtTime(0.034, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.095);
    });
  }

  /** 第一幕小径水洼踩水涟漪：清脆水滴 + 轻柔水花声 */
  public playWaterSplash(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. 清透水滴“咚！”（频率快速上挑）
    const dropOsc = ctx.createOscillator();
    const dropGain = ctx.createGain();
    dropOsc.type = 'sine';
    dropOsc.frequency.setValueAtTime(420, now);
    dropOsc.frequency.exponentialRampToValueAtTime(1180, now + 0.095);
    dropGain.gain.setValueAtTime(0.0001, now);
    dropGain.gain.linearRampToValueAtTime(0.065, now + 0.012);
    dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    dropOsc.connect(dropGain);
    dropGain.connect(ctx.destination);
    dropOsc.start(now);
    dropOsc.stop(now + 0.16);

    // 2. 轻柔水花扩散白噪
    const len = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.value = 1.4;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.032, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  /** 第四幕暖黄台灯拉绳清脆“咔哒”开关声 */
  public playLampClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.055].forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 1280 : 940, t);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 520 : 380, t + 0.035);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    });
  }

  /** 第三幕戳破飘浮委屈小乌云的“啵！”清甜泡泡音效 */
  public playCloudPop(combo = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pitchBoost = Math.min(1.55, 1 + (combo - 1) * 0.07);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380 * pitchBoost, now);
    osc.frequency.exponentialRampToValueAtTime(920 * pitchBoost, now + 0.085);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.072, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /** 第二幕：可爱木槌咚咚轻敲声（始终响应点击，哪怕未开背景音乐） */
  public playGavelTap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(255, t);
      osc.frequency.exponentialRampToValueAtTime(92, t + 0.085);
      gain.gain.setValueAtTime(0.085, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  /** 第三幕：闪电/冰霜/旋风柔和卡通音效 */
  public playWeatherEffect(kind: 'rain' | 'storm' | 'lightning' | 'snow' | 'tornado'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (kind === 'lightning') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 800;
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (kind === 'snow') {
      [1046.5, 1318.5, 1567.98].forEach((f, i) => {
        const t = now + i * 0.06;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.032, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.32);
      });
    } else if (kind === 'tornado') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.5);
      gain.gain.setValueAtTime(0.042, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    } else if (kind === 'rain') {
      this.playWaterSplash();
    } else {
      this.playSoftBoing();
    }
  }

  /** 第五幕：清脆盖章声 */
  public playStamp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
    this.playPopHeart();
  }

  /** 第六幕：扭蛋机旋钮咔哒与小球滚动碰撞声 */
  public playGachaSpin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.11, 0.24, 0.38, 0.54, 0.72].forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360 + idx * 55, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.06);
      gain.gain.setValueAtTime(0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  /** 传说扭蛋 / 集齐五颗爱心 / 星空高光治愈和弦 */
  public playMagicChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.04, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.75);
    });
  }

  /** 门铃“叮咚”温柔木质风铃声 */
  public playDoorbell(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [
      { f: 659.25, offset: 0, dur: 0.42 },
      { f: 523.25, offset: 0.22, dur: 0.65 },
    ].forEach(({ f, offset, dur }) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(f * 2, t);
      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.14, t);
      hGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.07, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(gain);
      harm.connect(hGain);
      hGain.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      harm.start(t);
      osc.stop(t + dur + 0.04);
      harm.stop(t + dur + 0.04);
    });
  }

  /** 放置奶茶/蛋糕到桌毯上的清脆瓷杯“叮”+治愈闪音 */
  public playTreatPlace(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [783.99, 1046.5, 1318.5].forEach((f, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(idx === 0 ? 0.065 : 0.042, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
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
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.036, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playSoftBoing(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.22);
    gain.gain.setValueAtTime(0.048, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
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

  /** 游乐场连击音：随着连击数清亮升调的木琴音 */
  public playCatchCombo(combo = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const semitone = Math.min(12, Math.max(0, combo - 1));
    const freq = 523.25 * Math.pow(2, semitone / 12);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.09);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.068, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /** 误点睡觉小兔子 / 接住臭乌云的搞笑“咚咚”提示音 */
  public playDecoyBonk(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.16);
    gain.gain.setValueAtTime(0.072, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** 抛毛线球弹跳声 */
  public playBallBounce(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.14].forEach((offset, i) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 340 : 420, t);
      osc.frequency.exponentialRampToValueAtTime(i === 0 ? 580 : 660, t + 0.08);
      gain.gain.setValueAtTime(0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  /** 游戏结束结算欢呼琶音 */
  public playGameFanfare(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.052, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  /** 解锁并摆放新家具的清脆闪亮祝贺和弦 */
  public playDecorUnlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, idx) => {
      const t = now + idx * 0.068;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.058, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }
}

export const soundEngine = new SoundEngine();
