const TAU = Math.PI * 2;

export function resizeCanvas(canvas) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * ratio); canvas.height = Math.floor(innerHeight * ratio);
  canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`;
}

export function renderNightDial(canvas, scene) {
  const { rings, nightfall, phase, breath, selected, reducedMotion } = scene;
  const ctx = canvas.getContext('2d'); const scale = Math.min(2, devicePixelRatio || 1);
  const width = innerWidth; const height = innerHeight; ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.clearRect(0, 0, width, height);
  const palette = nightfall.palette();
  const sky = ctx.createLinearGradient(0, 0, 0, height); sky.addColorStop(0, palette.skyTop); sky.addColorStop(.68, palette.skyBottom); sky.addColorStop(1, palette.horizon);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
  const glow = ctx.createRadialGradient(width * .5, height * palette.moonY, 5, width * .5, height * palette.moonY, height * .28);
  glow.addColorStop(0, `rgba(247,226,187,${palette.moonGlow})`); glow.addColorStop(1, 'rgba(50,39,73,0)'); ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);
  drawStars(ctx, width, height, palette, reducedMotion);
  drawMoon(ctx, width * .5, height * palette.moonY, palette);
  const centerX = width * .5; const centerY = height * .56; const dialFade = phase === 'breathing' ? .38 : phase === 'rest' ? .18 : 1;
  ctx.save(); ctx.globalAlpha = dialFade * palette.brightness;
  drawDial(ctx, centerX, centerY, rings, palette, selected, phase);
  ctx.restore();
  if (phase === 'breathing') drawBreathing(ctx, centerX, centerY, breath, palette);
  if (phase === 'rest') drawRest(ctx, centerX, centerY, palette);
}

function drawStars(ctx, width, height, palette, reducedMotion) {
  const stars = [[.08,.18,1.4],[.18,.31,1],[.28,.12,1.5],[.39,.23,.8],[.61,.13,1.2],[.73,.27,1.5],[.84,.17,.9],[.91,.34,1.4],[.1,.42,.7],[.87,.45,.8],[.53,.07,.7]];
  ctx.save(); ctx.globalAlpha = .25 + palette.mote * .9; ctx.fillStyle = palette.star;
  stars.forEach(([x,y,r], i) => { const drift = reducedMotion ? 0 : Math.sin(performance.now()/10000 + i) * .003; ctx.beginPath(); ctx.arc(width*(x+drift), height*y, r, 0, TAU); ctx.fill(); }); ctx.restore();
}

function drawMoon(ctx, x, y, palette) {
  ctx.save(); ctx.shadowColor = `rgba(244,221,180,${palette.moonGlow})`; ctx.shadowBlur = 24; ctx.fillStyle = '#f4e2bd'; ctx.beginPath(); ctx.arc(x, y, 27, 0, TAU); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = palette.skyTop; ctx.beginPath(); ctx.arc(x + 10, y - 7, 25, 0, TAU); ctx.fill(); ctx.restore();
}

function drawDial(ctx, x, y, rings, palette, selected, phase) {
  const outer = rings[rings.length - 1].radius + 34;
  ctx.save();
  ctx.strokeStyle = 'rgba(215,197,171,.16)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x,y,outer,0,TAU); ctx.stroke();
  ctx.setLineDash([2, 12]); ctx.strokeStyle = 'rgba(209,191,166,.21)'; ctx.beginPath(); ctx.arc(x,y,outer+10,0,TAU); ctx.stroke(); ctx.setLineDash([]);
  rings.forEach((ring, index) => drawRing(ctx, x, y, ring, palette, selected === index, phase));
  ctx.shadowColor = palette.river; ctx.shadowBlur = 16; ctx.fillStyle = palette.river; ctx.beginPath(); ctx.arc(x,y,7,0,TAU); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(17,20,42,.65)'; ctx.beginPath(); ctx.arc(x,y,3,0,TAU); ctx.fill();
  ctx.restore();
}

function drawRing(ctx, x, y, ring, palette, isSelected, phase) {
  const radius = ring.radius; const base = -Math.PI/2 + ring.angle;
  ctx.save(); ctx.translate(x,y);
  ctx.strokeStyle = isSelected ? 'rgba(241,207,154,.45)' : 'rgba(213,196,172,.27)'; ctx.lineWidth = ring.width; ctx.beginPath(); ctx.arc(0,0,radius,0,TAU); ctx.stroke();
  ctx.strokeStyle = isSelected ? 'rgba(247,215,164,.32)' : 'rgba(180,174,173,.16)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0,0,radius-ring.width*.5-4,0,TAU); ctx.stroke();
  ctx.strokeStyle = palette.river; ctx.lineWidth = ring.width*.62; ctx.lineCap = 'round'; ctx.shadowColor = palette.river; ctx.shadowBlur = ring.settled ? 22 : 11;
  ctx.beginPath(); ctx.arc(0,0,radius,base-.22,base+.22); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(235,213,178,.28)'; ctx.lineWidth = 1; for (let i=0;i<16;i++) { const a = i * TAU / 16 + ring.angle; const inner=radius-ring.width*.52; const len=i%4===0?8:4; ctx.beginPath(); ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner); ctx.lineTo(Math.cos(a)*(inner-len),Math.sin(a)*(inner-len)); ctx.stroke(); }
  if (isSelected && phase === 'turning') { ctx.strokeStyle = 'rgba(244,215,170,.58)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0,0,radius+ring.width*.58,base-.38,base+.38); ctx.stroke(); }
  ctx.restore();
}

function drawBreathing(ctx, x, y, breath, palette) {
  const scale = breath?.scale ?? .8; const radius = 60 + scale * 46;
  ctx.save(); ctx.globalAlpha = .92; ctx.shadowColor = palette.river; ctx.shadowBlur = 34; ctx.strokeStyle = palette.river; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x,y,radius,0,TAU); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(191,210,239,.11)'; ctx.beginPath(); ctx.arc(x,y,radius-3,0,TAU); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e9e5df'; ctx.font = '400 25px Georgia,serif'; ctx.fillText(breath?.label || 'breathe in', x, y); ctx.restore();
}

function drawRest(ctx, x, y, palette) {
  ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = '#e5e0dd'; ctx.shadowColor = palette.river; ctx.shadowBlur = 18; ctx.font = '400 58px Georgia,serif'; ctx.fillText('goodnight', x, y-5); ctx.shadowBlur = 0; ctx.fillStyle = '#b7bdcf'; ctx.font = '15px system-ui,sans-serif'; ctx.letterSpacing = '3px'; ctx.fillText('rest well', x, y+34); ctx.restore();
}

export function ringAtPoint(x, y, rings, px, py) {
  const distance = Math.hypot(px-x, py-y); let nearest = -1; let gap = Infinity;
  rings.forEach((ring, i) => { const next = Math.abs(distance-ring.radius); if (next < gap && next < ring.width*.75) { nearest = i; gap = next; } }); return nearest;
}
