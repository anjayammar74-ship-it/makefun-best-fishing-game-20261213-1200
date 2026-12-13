// The fishing day itself: cast, wait, hook, reel, catch, shop, ledger.
// Pure state + step functions (no drawing), so a headless play-test can run
// a whole day and the screenshot scenes can stage real moments.

import {
  CAST_MAX_X, CAST_MIN_X, DAY_SECONDS, PHASES, SPECIES, SURFACE_Y,
  UPGRADES, zoneForX,
} from './config.js';
import { clamp, makeRng } from './random.js';

const ROD_TIP = { x: 356, y: 300 };

export function createWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    seed, rng, t: 0, phase: PHASES.TITLE, phaseT: 0,
    timeLeft: DAY_SECONDS, coins: 0, score: 0, combo: 0, bestCombo: 0,
    catches: [], escaped: 0, casts: 0,
    upgrades: { rod: 0, line: 0, lure: 0 },
    aimX: 820, power: 0, powerDir: 1,
    bobber: { x: 0, y: 0, vx: 0, vy: 0, landed: false },
    waitT: 0, biteT: 0, biteWindow: 0.95,
    fish: null, lastCatch: null, message: '', messageT: 0,
    particles: [], ripples: [], shopReturn: PHASES.AIM,
    muted: false, events: [],
    ambient: [],
  };
  for (let i = 0; i < 16; i += 1) {
    world.ambient.push({
      x: rng.range(380, 1260), y: rng.range(SURFACE_Y + 46, 680),
      speed: rng.range(9, 30) * (rng.next() < 0.5 ? -1 : 1),
      size: rng.range(20, 52), species: SPECIES[rng.int(0, 5)],
      phase: rng.range(0, Math.PI * 2),
    });
  }
  return world;
}

export function startDay(world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh, { phase: PHASES.AIM, muted: world.muted });
  say(world, 'Aim with the mouse, hold SPACE or click to charge your cast.');
}

function say(world, text) {
  world.message = text;
  world.messageT = 4;
}

function emit(world, name) {
  world.events.push(name);
}

function setPhase(world, phase) {
  world.phase = phase;
  world.phaseT = 0;
}

/** Coins multiplier from the current catch streak. */
export function comboMultiplier(world) {
  return 1 + Math.min(world.combo, 8) * 0.25;
}

export function totalCatchValue(world) {
  return world.catches.reduce((sum, c) => sum + c.coins, 0);
}

export function bestCatch(world) {
  return world.catches.reduce((best, c) => (!best || c.coins > best.coins ? c : best), null);
}

/** Pick the fish that will bite, weighted by zone and lure level. */
function rollFish(world) {
  const zone = zoneForX(world.bobber.x);
  const lure = world.upgrades.lure;
  const species = world.rng.weighted(SPECIES, (s) => {
    const base = s.zones[zone.id];
    return base * (1 + lure * 0.35 * s.rarityRank);
  });
  const weightKg = world.rng.range(species.minKg, species.maxKg);
  return {
    species, weightKg, zone,
    x: world.bobber.x + world.rng.range(-160, 160),
    y: SURFACE_Y + world.rng.range(90, 210),
    dist: 100, tension: 18, stamina: 100,
    surgeT: world.rng.range(1.4, 2.6), surging: 0,
    perfect: false, dir: 1,
  };
}

/** The one-button verb, meaning depends on phase (also mouse click). */
export function pressAction(world) {
  switch (world.phase) {
    case PHASES.TITLE:
      startDay(world);
      emit(world, 'start');
      break;
    case PHASES.AIM:
      world.power = 0;
      world.powerDir = 1;
      setPhase(world, PHASES.CHARGE);
      break;
    case PHASES.WAIT:
      // Striking too early scares the fish away.
      world.combo = 0;
      say(world, 'Too soon! You scared it off. Cast again.');
      emit(world, 'scare');
      setPhase(world, PHASES.AIM);
      break;
    case PHASES.BITE:
      hookFish(world);
      break;
    case PHASES.CAUGHT:
      finishCatch(world);
      break;
    case PHASES.OVER:
      startDay(world);
      emit(world, 'start');
      break;
    default:
      break;
  }
}

/** Releasing the button throws the cast (only from CHARGE). */
export function releaseAction(world) {
  if (world.phase !== PHASES.CHARGE) return;
  const targetX = clamp(
    CAST_MIN_X + (world.aimX - CAST_MIN_X) * (0.35 + 0.65 * world.power),
    CAST_MIN_X, CAST_MAX_X,
  );
  const flight = 0.85;
  world.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (targetX - ROD_TIP.x) / flight,
    vy: (SURFACE_Y - ROD_TIP.y) / flight - 0.5 * 620 * flight,
    landed: false, targetX,
  };
  world.casts += 1;
  setPhase(world, PHASES.CAST);
  emit(world, 'cast');
}

function hookFish(world) {
  const fish = world.fish;
  fish.perfect = world.biteT <= 0.38;
  fish.dist = 100;
  fish.tension = fish.perfect ? 30 : 42;
  say(world, fish.perfect
    ? 'PERFECT HOOK! Hold to reel, ease off when tension spikes!'
    : 'Hooked! Hold to reel, ease off when tension spikes!');
  emit(world, fish.perfect ? 'perfect' : 'hook');
  splash(world, world.bobber.x, SURFACE_Y, 26);
  setPhase(world, PHASES.REEL);
}

function landFish(world) {
  const fish = world.fish;
  const base = Math.round(fish.weightKg * fish.species.value);
  const coins = Math.round(base * comboMultiplier(world) * (fish.perfect ? 1.5 : 1));
  world.combo += 1;
  world.bestCombo = Math.max(world.bestCombo, world.combo);
  const record = {
    species: fish.species, weightKg: fish.weightKg, coins,
    perfect: fish.perfect, zone: fish.zone,
  };
  world.catches.push(record);
  world.lastCatch = record;
  world.coins += coins;
  world.score += coins + fish.species.rarityRank * 25;
  splash(world, 430, SURFACE_Y, 40);
  emit(world, 'catch');
  setPhase(world, PHASES.CAUGHT);
}

function finishCatch(world) {
  world.fish = null;
  if (world.timeLeft <= 0) return endDay(world);
  say(world, 'Cast again — or press B for the tackle shop.');
  setPhase(world, PHASES.AIM);
}

function loseFish(world, reason) {
  world.escaped += 1;
  world.combo = 0;
  world.fish = null;
  say(world, reason);
  emit(world, 'escape');
  if (world.timeLeft <= 0) return endDay(world);
  setPhase(world, PHASES.AIM);
}

function endDay(world) {
  setPhase(world, PHASES.OVER);
  emit(world, 'over');
}

export function openShop(world) {
  if (![PHASES.AIM, PHASES.CAUGHT].includes(world.phase)) return;
  world.shopReturn = world.phase;
  setPhase(world, PHASES.SHOP);
  emit(world, 'shop');
}

export function closeShop(world) {
  if (world.phase !== PHASES.SHOP) return;
  if (world.shopReturn === PHASES.CAUGHT) finishCatch(world);
  else setPhase(world, PHASES.AIM);
}

/** Buy upgrade track `index` (0 rod, 1 line, 2 lure). Returns true if bought. */
export function buyUpgrade(world, index) {
  const track = UPGRADES[index];
  if (!track || world.phase !== PHASES.SHOP) return false;
  const level = world.upgrades[track.id];
  if (level >= track.costs.length) return false;
  const cost = track.costs[level];
  if (world.coins < cost) {
    say(world, `Not enough coins for ${track.name} (${cost}).`);
    emit(world, 'deny');
    return false;
  }
  world.coins -= cost;
  world.upgrades[track.id] = level + 1;
  say(world, `${track.levels[level + 1]} equipped!`);
  emit(world, 'buy');
  return true;
}

export function splash(world, x, y, count) {
  for (let i = 0; i < count; i += 1) {
    world.particles.push({
      x: x + world.rng.range(-8, 8), y,
      vx: world.rng.range(-90, 90), vy: world.rng.range(-240, -60),
      life: world.rng.range(0.35, 0.8), size: world.rng.range(2, 5),
    });
  }
  world.ripples.push({ x, y, r: 6, life: 1 });
}

/** Advance the day. `held` is the reel/charge button; `aimX` the mouse aim. */
export function stepWorld(world, dt, held, aimX) {
  world.t += dt;
  world.phaseT += dt;
  world.messageT = Math.max(0, world.messageT - dt);
  if (typeof aimX === 'number') world.aimX = clamp(aimX, CAST_MIN_X, CAST_MAX_X);

  for (const fish of world.ambient) {
    fish.x += fish.speed * dt;
    if (fish.x < 360) fish.speed = Math.abs(fish.speed);
    if (fish.x > 1270) fish.speed = -Math.abs(fish.speed);
  }
  world.particles = world.particles.filter((p) => {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 640 * dt;
    return p.life > 0 && p.y < SURFACE_Y + 14;
  });
  world.ripples = world.ripples.filter((r) => {
    r.life -= dt * 0.8; r.r += 46 * dt;
    return r.life > 0;
  });

  const timed = ![PHASES.TITLE, PHASES.SHOP, PHASES.OVER].includes(world.phase);
  if (timed) world.timeLeft = Math.max(0, world.timeLeft - dt);
  if (world.timeLeft <= 0 && [PHASES.AIM, PHASES.CHARGE, PHASES.WAIT, PHASES.BITE].includes(world.phase)) {
    return endDay(world);
  }

  switch (world.phase) {
    case PHASES.CHARGE:
      world.power += world.powerDir * dt * 1.15;
      if (world.power >= 1) { world.power = 1; world.powerDir = -1; }
      if (world.power <= 0) { world.power = 0; world.powerDir = 1; }
      break;
    case PHASES.CAST: {
      const b = world.bobber;
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt;
      if (b.y >= SURFACE_Y && b.vy > 0) {
        b.y = SURFACE_Y; b.landed = true;
        world.fish = rollFish(world);
        world.waitT = world.rng.range(1.1, 3.2) / (1 + world.upgrades.lure * 0.3);
        splash(world, b.x, SURFACE_Y, 14);
        say(world, `Bobber down in the ${zoneForX(b.x).name}. Wait for the bite…`);
        emit(world, 'splash');
        setPhase(world, PHASES.WAIT);
      }
      break;
    }
    case PHASES.WAIT: {
      const fish = world.fish;
      fish.x += (world.bobber.x - fish.x) * dt * 0.9;
      fish.y += ((SURFACE_Y + 34) - fish.y) * dt * 0.9;
      world.waitT -= dt;
      if (world.waitT <= 0) {
        world.biteT = 0;
        splash(world, world.bobber.x, SURFACE_Y, 10);
        say(world, 'BITE! Press SPACE / click NOW!');
        emit(world, 'bite');
        setPhase(world, PHASES.BITE);
      }
      break;
    }
    case PHASES.BITE:
      world.biteT += dt;
      if (world.biteT > world.biteWindow) {
        loseFish(world, 'It slipped the hook… Watch for the splash and strike fast.');
      }
      break;
    case PHASES.REEL:
      stepReel(world, dt, held);
      break;
    case PHASES.CAUGHT:
      if (world.phaseT > 3.4) finishCatch(world);
      break;
    default:
      break;
  }
}

function stepReel(world, dt, held) {
  const fish = world.fish;
  const fight = fish.species.fight;
  fish.surgeT -= dt;
  if (fish.surgeT <= 0) {
    fish.surging = world.rng.range(0.5, 1.0);
    fish.surgeT = world.rng.range(1.6, 3.0) / fight;
    splash(world, fish.x, SURFACE_Y, 12);
    emit(world, 'surge');
  }
  fish.surging = Math.max(0, fish.surging - dt);

  const lineEase = 1 - world.upgrades.line * 0.16;
  if (held) fish.tension += (20 + fight * 7) * lineEase * dt;
  else fish.tension -= 38 * dt;
  if (fish.surging > 0) fish.tension += fight * 22 * lineEase * dt;
  fish.tension = clamp(fish.tension, 0, 112);

  const sweet = fish.tension >= 32 && fish.tension <= 78;
  if (held) {
    const reelRate = (12.5 + world.upgrades.rod * 4) * (sweet ? 1.5 : 0.85) / fight;
    fish.dist -= reelRate * dt;
    if (sweet) fish.stamina -= 22 * dt;
  } else if (fish.surging > 0) {
    fish.dist += fight * 3.2 * dt; // it runs while you rest
  }
  fish.stamina = clamp(fish.stamina, 0, 100);
  if (fish.stamina <= 0) fish.dist -= 14 * dt; // exhausted: haul it in

  // The fish swims toward the pier as distance closes, thrashing at the top.
  const progress = 1 - clamp(fish.dist, 0, 100) / 100;
  fish.x = world.bobber.x + (452 - world.bobber.x) * progress
    + Math.sin(world.t * 7) * 14 * (fish.surging > 0 ? 1.6 : 0.7);
  fish.y = SURFACE_Y + 26 + Math.sin(world.t * 5.2) * 16 - progress * 10;
  fish.dir = fish.surging > 0 ? 1 : -1;
  if (world.rng.next() < dt * 6) splash(world, fish.x, SURFACE_Y, 3);

  if (fish.tension >= 100) {
    loseFish(world, 'SNAP! The line broke — ease off during surges.');
  } else if (fish.dist <= 0) {
    landFish(world);
  }
}

/** Letter grade for the day ledger. */
export function dayGrade(world) {
  const worth = totalCatchValue(world);
  if (worth >= 1100) return 'S — Legend of the Pier';
  if (worth >= 750) return 'A — Master Angler';
  if (worth >= 480) return 'B — Fine Catch';
  if (worth >= 260) return 'C — Honest Day';
  if (worth > 0) return 'D — A Few for Supper';
  return '— The fish won today';
}
