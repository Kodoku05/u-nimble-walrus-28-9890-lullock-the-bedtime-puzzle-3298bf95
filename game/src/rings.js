import { seededRandom } from './random.js';

export const MAX_TURN_DEGREES_PER_SECOND = 14;
export const SETTLE_TOLERANCE_DEGREES = 7;
const MAX_SPEED = MAX_TURN_DEGREES_PER_SECOND * Math.PI / 180;
const ACCELERATION = 2.4;
const SETTLE_TIME = 1.2;

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const approach = (from, to, amount) => from + (to - from) * Math.min(1, amount);

export function createRings(seed = 7) {
  const random = seededRandom(seed);
  const offsets = [-0.82, 0.53, -0.38];
  return offsets.map((hint, index) => {
    const wobble = (random() - 0.5) * 0.26;
    return { index, radius: 110 + index * 53, width: 34, angle: hint + wobble, velocity: 0, intent: 0, settling: 0, settled: false, turns: 0, selected: index === 1 };
  });
}

export function selectRing(rings, index) {
  rings.forEach((ring, i) => { ring.selected = i === index; });
  return rings[index];
}

export function selectedRing(rings) { return rings.find((ring) => ring.selected) || rings[0]; }

export function requestRingTurn(rings, index, direction) {
  const ring = rings[index];
  if (!ring) return;
  ring.intent = Math.max(-1, Math.min(1, direction));
  if (direction !== 0) ring.settled = false;
}

export function nudgeRing(rings, index, direction) {
  requestRingTurn(rings, index, direction);
}

export function stopRing(rings, index) { if (rings[index]) rings[index].intent = 0; }

export function updateRings(rings, seconds) {
  let moved = 0;
  rings.forEach((ring) => {
    const desired = ring.intent * MAX_SPEED;
    ring.velocity = approach(ring.velocity, desired, ACCELERATION * seconds);
    if (Math.abs(ring.velocity) < 0.00002) ring.velocity = 0;
    ring.angle = wrap(ring.angle + ring.velocity * seconds);
    ring.turns += Math.abs(ring.velocity * seconds);
    moved += Math.abs(ring.velocity * seconds);
    const distance = Math.abs(wrap(ring.angle));
    const closeEnough = distance < SETTLE_TOLERANCE_DEGREES * Math.PI / 180;
    if (closeEnough && Math.abs(ring.velocity) < 0.035 && ring.intent === 0) {
      ring.settling = Math.min(1, ring.settling + seconds / SETTLE_TIME);
      ring.angle = approach(ring.angle, 0, seconds / SETTLE_TIME);
      if (ring.settling >= 1) ring.settled = true;
    } else {
      ring.settling = Math.max(0, ring.settling - seconds * 2);
      if (!closeEnough || ring.intent !== 0) ring.settled = false;
    }
  });
  return moved;
}

export function joined(rings) { return rings.every((ring) => ring.settled); }
export function joinProgress(rings) {
  const joiningWindow = 0.68;
  return rings.reduce((sum, ring) => sum + Math.max(0, 1 - Math.abs(wrap(ring.angle)) / joiningWindow), 0) / rings.length;
}

export function stageRings(rings, angles, settled = false) {
  rings.forEach((ring, i) => { ring.angle = angles[i] ?? 0; ring.velocity = 0; ring.intent = 0; ring.settling = settled ? 1 : 0; ring.settled = settled; });
}
