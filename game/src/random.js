export function seededRandom(seed = 1) {
  let state = (Number(seed) >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function sessionSeed() {
  const value = new URLSearchParams(location.search).get('seed');
  return Number.isFinite(Number(value)) ? Number(value) : 7;
}
