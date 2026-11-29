import { joined, joinProgress, updateRings } from './rings.js';

export const PHASE_TURNING = 'turning';
export const PHASE_JOINED = 'joined';
export const PHASE_BREATHING = 'breathing';
export const PHASE_REST = 'rest';

export class LullockSession {
  constructor(rings, nightfall, breathing, sound) {
    this.rings = rings; this.nightfall = nightfall; this.breathing = breathing; this.sound = sound;
    this.phase = PHASE_TURNING; this.joinedFor = 0; this.totalTurn = 0; this.lastSettled = rings.map((ring) => ring.settled); this.announcedJoin = false;
  }
  update(seconds) {
    if (this.phase === PHASE_TURNING || this.phase === PHASE_JOINED) {
      const moved = updateRings(this.rings, seconds); this.totalTurn += moved;
      const progress = joinProgress(this.rings); this.nightfall.update(progress, moved, seconds); this.sound.updateNightfall(this.nightfall.value, seconds);
      this.rings.forEach((ring, index) => { if (ring.settled && !this.lastSettled[index]) this.sound.settleChime(); this.lastSettled[index] = ring.settled; });
      if (joined(this.rings)) { this.phase = PHASE_JOINED; this.joinedFor += seconds; if (!this.announcedJoin) { this.sound.joiningTone(); this.announcedJoin = true; } if (this.joinedFor > 2) { this.phase = PHASE_BREATHING; this.breathing.begin(); } }
    } else if (this.phase === PHASE_BREATHING) {
      this.breathing.update(seconds); this.nightfall.stage(Math.max(this.nightfall.value, 0.95)); this.sound.updateNightfall(this.nightfall.value, seconds);
      if (this.breathing.finished()) this.phase = PHASE_REST;
    }
  }
  stage(phase, value, angles, stageRings) {
    stageRings(this.rings, angles, phase === PHASE_REST);
    this.phase = phase; this.nightfall.stage(value); this.joinedFor = phase === PHASE_JOINED ? 2 : 0; this.lastSettled = this.rings.map((ring) => ring.settled);
    if (phase === PHASE_BREATHING) this.breathing.stage(2.4);
  }
  reset(create) { this.rings = create(); this.phase = PHASE_TURNING; this.joinedFor = 0; this.totalTurn = 0; this.announcedJoin = false; this.lastSettled = this.rings.map((ring) => ring.settled); this.nightfall.stage(0); this.breathing.active = false; }
  progress() { return joinProgress(this.rings); }
}
