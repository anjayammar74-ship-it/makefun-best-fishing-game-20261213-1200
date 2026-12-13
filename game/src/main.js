// Tide Ledger entry point: canvas, fixed-step loop, input wiring, sounds.
// A ?shot= scene freezes one staged frame for screenshots; otherwise the
// day runs live. window.__tideLedger exposes the world for play-tests.

import { PHASES, VIEW } from './config.js';
import { playSound } from './audio.js';
import { createInput } from './input.js';
import { seedFromLocation } from './random.js';
import { drawScene } from './scene.js';
import { stageShot } from './shots.js';
import { drawUi } from './ui.js';
import {
  buyUpgrade, closeShop, createWorld, openShop, pressAction,
  releaseAction, startDay, stepWorld,
} from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const world = createWorld(seedFromLocation());
const input = createInput(canvas);
const shot = new URLSearchParams(location.search).get('shot');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function draw() {
  drawScene(ctx, world);
  drawUi(ctx, world);
}

function announce() {
  const label = {
    [PHASES.TITLE]: 'Tide Ledger title screen. Press space to start fishing.',
    [PHASES.AIM]: `Aim your cast. ${world.catches.length} fish caught, ${Math.ceil(world.timeLeft)} seconds left.`,
    [PHASES.BITE]: 'Bite! Press space now!',
    [PHASES.REEL]: `Reeling in a ${world.fish?.species.name ?? 'fish'}.`,
    [PHASES.CAUGHT]: `Caught a ${world.lastCatch?.species.name ?? 'fish'} for ${world.lastCatch?.coins ?? 0} coins.`,
    [PHASES.SHOP]: 'Tackle shop. Press 1, 2 or 3 to buy, B to leave.',
    [PHASES.OVER]: `Day over. ${world.catches.length} fish caught. Press space to fish again.`,
  }[world.phase];
  if (label && status.textContent !== label) status.textContent = label;
}

function handleQueue() {
  for (const action of input.queue.splice(0)) {
    if (action === 'press') {
      if (world.phase === PHASES.SHOP) closeShop(world);
      else pressAction(world);
    } else if (action === 'release') releaseAction(world);
    else if (action === 'shop') {
      if (world.phase === PHASES.SHOP) closeShop(world);
      else openShop(world);
    } else if (action === 'close') closeShop(world);
    else if (action === 'mute') world.muted = !world.muted;
    else if (action === 'restart' && world.phase === PHASES.OVER) startDay(world);
    else if (action.startsWith('buy')) buyUpgrade(world, Number(action.slice(3)));
  }
  for (const event of world.events.splice(0)) playSound(event, world.muted);
}

if (shot) {
  stageShot(shot, world);
  draw();
  announce();
} else {
  const STEP = 1 / 60;
  let last = performance.now();
  let carry = 0;
  const frame = (now) => {
    carry += Math.min(0.1, (now - last) / 1000);
    last = now;
    handleQueue();
    while (carry >= STEP) {
      stepWorld(world, STEP, input.held, input.aimX);
      carry -= STEP;
    }
    for (const event of world.events.splice(0)) playSound(event, world.muted);
    draw();
    announce();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Play-test hooks: step the real rules headlessly and read the state back.
window.__tideLedger = {
  world, input, pressAction, releaseAction, stepWorld, startDay,
  openShop, closeShop, buyUpgrade, draw,
};
