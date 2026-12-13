// Screenshot scenes (?shot=cover|bite|shop|ledger&seed=N): each stages a
// real moment of the game — same world, same renderer — frozen at a fixed
// time so the same seed always renders the same frame.

import { PHASES, SPECIES, SURFACE_Y } from './config.js';
import { startDay } from './world.js';

const byId = (id) => SPECIES.find((s) => s.id === id);

function record(world, id, weightKg, coins, perfect, zoneName) {
  const species = byId(id);
  world.catches.push({
    species, weightKg, coins, perfect,
    zone: { id: 'channel', name: zoneName },
  });
  world.coins += coins;
  world.score += coins;
}

function seedDay(world) {
  startDay(world);
  world.t = 12.4;
  world.timeLeft = 47;
  record(world, 'mackerel', 1.24, 18, false, 'Channel');
  record(world, 'snapper', 2.61, 94, true, 'Deep Water');
  record(world, 'bass', 2.05, 46, false, 'Channel');
  world.combo = 3;
  world.bestCombo = 3;
  world.casts = 4;
}

export function stageShot(name, world) {
  seedDay(world);
  if (name === 'bite') {
    world.phase = PHASES.BITE;
    world.biteT = 0.12;
    world.bobber = { x: 880, y: SURFACE_Y, vx: 0, vy: 0, landed: true };
    world.fish = {
      species: byId('trout'), weightKg: 3.4, zone: { id: 'channel', name: 'Channel' },
      x: 806, y: SURFACE_Y + 40, dist: 100, tension: 20, stamina: 100,
      surgeT: 2, surging: 0, perfect: false, dir: 1,
    };
    world.message = 'BITE! Press SPACE / click NOW!';
    world.messageT = 9;
    return;
  }
  if (name === 'shop') {
    world.phase = PHASES.SHOP;
    world.shopReturn = PHASES.AIM;
    world.coins = 158;
    world.upgrades = { rod: 1, line: 1, lure: 0 };
    world.messageT = 0;
    return;
  }
  if (name === 'ledger') {
    record(world, 'koi', 4.82, 460, true, 'Deep Water');
    record(world, 'trout', 2.94, 170, false, 'Deep Water');
    world.escaped = 2;
    world.timeLeft = 0;
    world.phase = PHASES.OVER;
    world.messageT = 0;
    return;
  }
  // Cover: mid-fight with a Golden Koi on the line, log filling up.
  world.phase = PHASES.REEL;
  world.bobber = { x: 1010, y: SURFACE_Y, vx: 0, vy: 0, landed: true };
  world.fish = {
    species: byId('koi'), weightKg: 4.82, zone: { id: 'deep', name: 'Deep Water' },
    x: 742, y: SURFACE_Y + 30, dist: 44, tension: 63, stamina: 46,
    surgeT: 2, surging: 0.6, perfect: true, dir: 1,
  };
  world.message = 'PERFECT HOOK! Hold to reel, ease off when tension spikes!';
  world.messageT = 9;
  for (let i = 0; i < 22; i += 1) {
    world.particles.push({
      x: 742 + ((i * 37) % 90) - 45, y: SURFACE_Y - ((i * 53) % 66),
      vx: 0, vy: 0, life: 1, size: 2.5 + (i % 4),
    });
  }
  world.ripples.push({ x: 742, y: SURFACE_Y, r: 58, life: 0.9 });
  world.ripples.push({ x: 742, y: SURFACE_Y, r: 96, life: 0.55 });
}
