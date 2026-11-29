export class QuietSoundscape {
  constructor(button) { this.button = button; this.context = null; this.master = null; this.muted = false; this.started = false; this.pad = []; }
  start() {
    if (this.started) { if (this.context.state === 'suspended') this.context.resume(); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    this.context = new Audio();
    this.master = this.context.createGain();
    this.master.gain.value = 0.0001;
    const filter = this.context.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 720; filter.Q.value = 0.35;
    this.master.connect(filter).connect(this.context.destination);
    [196, 294].forEach((frequency, index) => {
      const oscillator = this.context.createOscillator(); oscillator.type = index ? 'triangle' : 'sine'; oscillator.frequency.value = frequency; oscillator.detune.value = index ? -3 : 2;
      const gain = this.context.createGain(); gain.gain.value = index ? 0.24 : 0.34; oscillator.connect(gain).connect(this.master); oscillator.start(); this.pad.push(oscillator);
    });
    this.started = true;
    this.button.addEventListener('click', () => this.toggle());
    this.button.textContent = 'sound on';
  }
  updateNightfall(value, seconds) {
    if (!this.master || !this.context) return;
    const target = this.muted ? 0.0001 : 0.16 - value * 0.13;
    this.master.gain.setTargetAtTime(target, this.context.currentTime, Math.max(0.25, seconds * 3));
  }
  toggle() {
    this.muted = !this.muted;
    this.button.setAttribute('aria-pressed', String(this.muted));
    this.button.textContent = this.muted ? 'sound off' : 'sound on';
    if (this.master && this.context) this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.13, this.context.currentTime, 1.2);
  }
  settleChime() { this.tone(440, 1.4, 0.045); }
  joiningTone() { this.tone(220, 2.4, 0.07); }
  tone(frequency, duration, volume) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator(); const gain = this.context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, now); oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.97, now + duration);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(volume, now + 0.18); gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(this.context.destination); oscillator.start(now); oscillator.stop(now + duration + 0.05);
  }
}
