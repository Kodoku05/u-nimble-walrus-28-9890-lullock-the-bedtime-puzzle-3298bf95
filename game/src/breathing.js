export const BREATH_CYCLE_SECONDS = 11;
export const BREATH_COUNT = 3;

export class BreathingCue {
  constructor() { this.elapsed = 0; this.active = false; }
  begin() { this.elapsed = 0; this.active = true; }
  update(seconds) { if (this.active) this.elapsed += seconds; return this.state(); }
  stage(seconds) { this.elapsed = seconds; this.active = true; }
  state() {
    const total = BREATH_CYCLE_SECONDS * BREATH_COUNT;
    const time = Math.min(this.elapsed, total - 0.001);
    const inTime = time % BREATH_CYCLE_SECONDS;
    if (inTime < 4) return { phase: 'in', label: 'breathe in', progress: inTime / 4, scale: easeInOut(inTime / 4), finished: false };
    if (inTime < 5) return { phase: 'hold', label: 'softly hold', progress: inTime - 4, scale: 1, finished: false };
    return { phase: 'out', label: 'and out', progress: (inTime - 5) / 6, scale: 1 - easeInOut((inTime - 5) / 6) * 0.58, finished: false };
  }
  finished() { return this.active && this.elapsed >= BREATH_CYCLE_SECONDS * BREATH_COUNT; }
}

function easeInOut(value) { return 0.5 - Math.cos(Math.max(0, Math.min(1, value)) * Math.PI) / 2; }
