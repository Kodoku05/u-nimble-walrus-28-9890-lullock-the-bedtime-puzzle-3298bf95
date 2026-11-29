import { PHASE_BREATHING, PHASE_REST, PHASE_TURNING } from './session.js';
import { stageRings } from './rings.js';

export function stageScreenshot(name, session, rings, breathing) {
  if (name === 'dimming') {
    stageRings(rings, [0.01, -0.025, 0.15], false); rings.forEach((ring, i) => { ring.settled = i < 2; ring.settling = i < 2 ? 1 : .4; }); session.phase = PHASE_TURNING; session.nightfall.stage(.64); session.lastSettled = rings.map((ring) => ring.settled); return;
  }
  if (name === 'breathing') { stageRings(rings, [0,0,0], true); session.phase = PHASE_BREATHING; session.nightfall.stage(.94); breathing.stage(2.4); return; }
  if (name === 'rest') { stageRings(rings, [0,0,0], true); session.phase = PHASE_REST; session.nightfall.stage(1); return; }
  stageRings(rings, [.92, -.68, .42], false); session.phase = PHASE_TURNING; session.nightfall.stage(.07);
}

export function requestedShot() { return new URLSearchParams(location.search).get('shot') || ''; }
