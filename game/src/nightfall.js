const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;

export class Nightfall {
  constructor() { this.value = 0; this.target = 0; this.degreesTurned = 0; }
  update(progress, degrees, seconds) {
    this.degreesTurned += degrees * 180 / Math.PI;
    const turning = clamp(this.degreesTurned / 900, 0, 0.46);
    this.target = Math.max(this.target, clamp(progress, 0, 1) * 0.7 + turning);
    this.value = Math.max(this.value, lerp(this.value, this.target, 1 - Math.exp(-seconds / 4.5)));
    return this.value;
  }
  stage(value) { this.value = clamp(value, 0, 1); this.target = this.value; }
  palette() {
    const n = this.value;
    return {
      skyTop: mix('#2c1930', '#080b1d', n),
      skyBottom: mix('#9b5e53', '#111a38', n),
      horizon: mix('#db9b69', '#273a68', n),
      ring: mix('#d9ae82', '#8399bd', n),
      river: mix('#f6c477', '#b6c9ec', n),
      star: mix('#f5d9ab', '#a4b9df', n),
      brightness: lerp(1, 0.57, n),
      moonY: lerp(0.25, 0.31, n),
      moonGlow: lerp(0.34, 0.16, n),
      mote: lerp(0.36, 0.05, n),
    };
  }
}

function mix(first, second, amount) {
  const a = first.match(/\w\w/g).map((x) => parseInt(x, 16));
  const b = second.match(/\w\w/g).map((x) => parseInt(x, 16));
  return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * amount)).join(',')})`;
}
