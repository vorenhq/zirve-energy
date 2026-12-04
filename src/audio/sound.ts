// Web Audio ile üretilen sesler. Varsayılan kapalı; AudioContext yalnızca
// kullanıcı ses düğmesine bastığında oluşturulur.

type Ctx = typeof AudioContext;

export class Sound {
  private ac: AudioContext | null = null;
  private pad: GainNode | null = null;
  on = false;

  private ctx(): AudioContext | null {
    if (!this.ac) {
      const C: Ctx | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctx }).webkitAudioContext;
      if (!C) return null;
      this.ac = new C();
    }
    if (this.ac.state === 'suspended') void this.ac.resume();
    return this.ac;
  }

  /** Aç/kapat; yeni durumu döndürür. */
  toggle(): boolean {
    const a = this.ctx();
    if (!a) return false;
    this.on = !this.on;
    if (this.on && !this.pad) this.startPad(a);
    const g = this.pad!.gain;
    g.cancelScheduledValues(a.currentTime);
    g.setValueAtTime(g.value, a.currentTime);
    g.linearRampToValueAtTime(this.on ? 0.05 : 0, a.currentTime + 0.8);
    this.blip(660);
    return this.on;
  }

  /** Karusel geçişi: bant geçiren gürültü süpürmesi. */
  whoosh() {
    if (!this.on || !this.ac) return;
    const a = this.ac, t = a.currentTime, n = Math.floor(a.sampleRate * 0.6);
    const b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b;
    f.type = 'bandpass';
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, t);
    f.frequency.exponentialRampToValueAtTime(3200, t + 0.3);
    f.frequency.exponentialRampToValueAtTime(800, t + 0.55);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
    s.connect(f).connect(g).connect(a.destination);
    s.start(t);
  }

  /** Adım geçişi: kısa sinüs. */
  blip(fq: number) {
    if (!this.on || !this.ac) return;
    const a = this.ac, t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(fq, t);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + 0.3);
  }

  /** Ortam sesi: alçak geçiren filtreli dört osilatör, yavaş LFO. */
  private startPad(a: AudioContext) {
    this.pad = a.createGain();
    this.pad.gain.value = 0;
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 380;
    f.connect(this.pad).connect(a.destination);
    [55, 82.4, 110, 164.8].forEach((q, i) => {
      const o = a.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sawtooth';
      o.frequency.value = q;
      o.detune.value = (i - 1.5) * 7;
      const g = a.createGain();
      g.gain.value = 0.25;
      o.connect(g).connect(f);
      o.start();
    });
    const l = a.createOscillator(), lg = a.createGain();
    l.frequency.value = 0.07;
    lg.gain.value = 160;
    l.connect(lg).connect(f.frequency);
    l.start();
  }
}
