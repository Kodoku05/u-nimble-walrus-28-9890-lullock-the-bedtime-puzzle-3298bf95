import { nudgeRing, requestRingTurn, selectRing, selectedRing, stopRing } from './rings.js';
import { ringAtPoint } from './render.js';

export function wireGentleInput(canvas, rings, callbacks) {
  let pointer = null;
  const center = () => ({ x: innerWidth * .5, y: innerHeight * .56 });
  const wake = () => callbacks.onInteraction?.();
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect(); const p = center(); const x = event.clientX - rect.left; const y = event.clientY - rect.top;
    const index = ringAtPoint(p.x, p.y, rings, x, y); if (index < 0) return;
    selectRing(rings, index); canvas.setPointerCapture(event.pointerId); pointer = { id: event.pointerId, index, angle: Math.atan2(y-p.y, x-p.x) }; wake(); callbacks.onSelect?.(index);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!pointer || event.pointerId !== pointer.id) return; const rect = canvas.getBoundingClientRect(); const p = center(); const angle = Math.atan2(event.clientY-rect.top-p.y, event.clientX-rect.left-p.x); let delta = angle-pointer.angle;
    if (delta > Math.PI) delta -= Math.PI*2; if (delta < -Math.PI) delta += Math.PI*2; pointer.angle = angle;
    const direction = Math.sign(delta); if (direction) nudgeRing(rings, pointer.index, direction); wake();
  });
  const release = (event) => { if (!pointer || event.pointerId !== pointer.id) return; stopRing(rings, pointer.index); pointer = null; };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('wheel', (event) => { event.preventDefault(); const ring = selectedRing(rings); nudgeRing(rings, ring.index, event.deltaY > 0 ? 1 : -1); window.setTimeout(() => stopRing(rings, ring.index), 180); wake(); }, { passive:false });
  canvas.addEventListener('keydown', (event) => {
    const ring = selectedRing(rings); let direction = 0;
    if (event.key === 'ArrowLeft') direction = -1; if (event.key === 'ArrowRight') direction = 1;
    if (event.key === 'ArrowUp' || event.key === 'Tab') { event.preventDefault(); selectRing(rings, (ring.index + rings.length - 1) % rings.length); callbacks.onSelect?.(selectedRing(rings).index); wake(); return; }
    if (event.key === 'ArrowDown') { event.preventDefault(); selectRing(rings, (ring.index + 1) % rings.length); callbacks.onSelect?.(selectedRing(rings).index); wake(); return; }
    if (direction) { event.preventDefault(); requestRingTurn(rings, ring.index, direction); wake(); }
  });
  canvas.addEventListener('keyup', (event) => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') stopRing(rings, selectedRing(rings).index); });
  canvas.addEventListener('focus', () => callbacks.onFocus?.());
}
