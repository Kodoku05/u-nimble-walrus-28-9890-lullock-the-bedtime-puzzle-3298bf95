import { BreathingCue } from './breathing.js';
import { wireGentleInput } from './input.js';
import { Nightfall } from './nightfall.js';
import { renderNightDial, resizeCanvas } from './render.js';
import { createRings, selectedRing } from './rings.js';
import { seededRandom, sessionSeed } from './random.js';
import { LullockSession, PHASE_BREATHING, PHASE_JOINED, PHASE_REST } from './session.js';
import { QuietSoundscape } from './sound.js';
import { requestedShot, stageScreenshot } from './shots.js';

const canvas = document.querySelector('#game');
const phaseCaption = document.querySelector('#phase');
const title = document.querySelector('#title');
const instruction = document.querySelector('#instruction');
const status = document.querySelector('#status');
const soundButton = document.querySelector('#sound');
const restart = document.querySelector('#restart');
const seed = sessionSeed();
let rings = createRings(seed);
const nightfall = new Nightfall();
const breathing = new BreathingCue();
const sound = new QuietSoundscape(soundButton);
const session = new LullockSession(rings, nightfall, breathing, sound);
let announced = '';
let previousPhase = session.phase;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

resizeCanvas(canvas); addEventListener('resize', () => resizeCanvas(canvas));
wireGentleInput(canvas, rings, { onInteraction: () => sound.start(), onSelect: (index) => announce(`ring ${index + 1} is listening`), onFocus: () => announce('choose a ring, then turn it slowly') });
soundButton.addEventListener('click', () => sound.start());
restart.addEventListener('click', () => { location.href = `${location.pathname}?seed=${seed + 11}`; });

const shot = requestedShot();
if (shot) stageScreenshot(shot, session, rings, breathing);
updateCopy();
window.__LULLOCK_READY__ = true;

let lastTime = performance.now();
function frame(now) {
  const seconds = Math.min(.08, (now - lastTime) / 1000); lastTime = now;
  session.update(reducedMotion ? seconds * .6 : seconds);
  if (session.phase !== previousPhase) { previousPhase = session.phase; announce(session.phase === PHASE_JOINED ? 'the light is joined' : session.phase === PHASE_BREATHING ? 'breathe in' : session.phase === PHASE_REST ? 'goodnight' : 'the rings are ready'); updateCopy(); }
  updateCopy();
  renderNightDial(canvas, { rings, nightfall, phase: session.phase, breath: breathing.state(), selected: selectedRing(rings).index, reducedMotion });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function updateCopy() {
  if (session.phase === PHASE_BREATHING) { phaseCaption.textContent = breathing.state().label; title.textContent = 'Lullock'; instruction.textContent = 'a small pause for the night'; restart.classList.remove('visible'); return; }
  if (session.phase === PHASE_REST) { phaseCaption.textContent = 'night'; title.textContent = 'Lullock'; instruction.textContent = 'the night is quiet now'; restart.classList.add('visible'); return; }
  phaseCaption.textContent = nightfall.value > .55 ? 'the light settles' : 'evening'; title.textContent = 'Lullock'; instruction.textContent = 'Turn each ring slowly until the light joins.'; restart.classList.remove('visible');
}

function announce(message) { if (message === announced) return; announced = message; status.textContent = message; }
