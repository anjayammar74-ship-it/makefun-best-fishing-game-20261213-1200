// The bay at sunset: sky, water, pier and angler, all painted on canvas.
// Draw order is back-to-front; the fish and line sit on top of the water.

import { ANGLER_X, PHASES, PIER_DECK_Y, SURFACE_Y, VIEW, zoneForX } from './config.js';
import { drawFish } from './fish-art.js';

function sky(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  grad.addColorStop(0, '#2c3e70');
  grad.addColorStop(0.45, '#7a5a9e');
  grad.addColorStop(0.78, '#e87a5d');
  grad.addColorStop(1, '#f7b267');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, SURFACE_Y);

  // Sun low over the water, with a halo.
  const sunX = 980; const sunY = SURFACE_Y - 66;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,214,140,0.85)');
  halo.addColorStop(1, 'rgba(255,180,110,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, Math.PI * 2); ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,205,190,0.55)';
  const clouds = [[180, 78, 90], [520, 52, 70], [760, 118, 110], [1120, 66, 80], [380, 150, 60]];
  for (const [cx, cy, w] of clouds) {
    const x = ((cx + t * 6) % (VIEW.width + 240)) - 120;
    for (const [dx, dy, r] of [[0, 0, 0.32], [-0.4, 0.08, 0.24], [0.42, 0.1, 0.26], [0.1, -0.16, 0.24]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * w, cy + dy * w, w * r, w * r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Birds.
  ctx.strokeStyle = 'rgba(38,34,64,0.8)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i += 1) {
    const bx = 300 + i * 130 + Math.sin(t * 0.4 + i) * 16;
    const by = 96 + (i % 3) * 34 + Math.cos(t * 0.7 + i * 2) * 6;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
  // Headlands.
  ctx.fillStyle = '#4a4470';
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y); ctx.lineTo(0, 330); ctx.lineTo(210, 282);
  ctx.lineTo(430, 356); ctx.lineTo(560, SURFACE_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3c3862';
  ctx.beginPath();
  ctx.moveTo(VIEW.width, SURFACE_Y); ctx.lineTo(VIEW.width, 300);
  ctx.lineTo(1090, 344); ctx.lineTo(940, SURFACE_Y); ctx.closePath(); ctx.fill();
  lighthouse(ctx, 1188, t);
}

function lighthouse(ctx, x, t) {
  ctx.fillStyle = '#2e2c52';
  ctx.beginPath();
  ctx.moveTo(x - 46, SURFACE_Y); ctx.lineTo(x - 18, 356); ctx.lineTo(x + 30, 356);
  ctx.lineTo(x + 52, SURFACE_Y); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = i % 2 ? '#e8e2d4' : '#c94f4f';
    const y = 356 - (i + 1) * 26;
    ctx.fillRect(x - 13 + i * 1.2, y, 26 - i * 2.4, 26);
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - 9, 356 - 4 * 26 - 16, 18, 16);
  ctx.fillStyle = '#2e2c52';
  ctx.beginPath();
  ctx.moveTo(x - 14, 356 - 4 * 26 - 16); ctx.lineTo(x, 356 - 4 * 26 - 34);
  ctx.lineTo(x + 14, 356 - 4 * 26 - 16); ctx.closePath(); ctx.fill();
  const sweep = 0.5 + 0.5 * Math.sin(t * 0.55);
  const beam = ctx.createLinearGradient(x, 228, x - 340, 300);
  beam.addColorStop(0, `rgba(255,233,168,${0.28 * sweep})`);
  beam.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(x - 8, 228); ctx.lineTo(x - 350, 268); ctx.lineTo(x - 350, 332);
  ctx.lineTo(x - 8, 244); ctx.closePath(); ctx.fill();
}

function water(ctx, world) {
  const t = world.t;
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, VIEW.height);
  grad.addColorStop(0, '#2e7fa8');
  grad.addColorStop(0.35, '#1d5f8a');
  grad.addColorStop(1, '#0d3358');
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, VIEW.width, VIEW.height - SURFACE_Y);

  // Sun glitter path.
  ctx.fillStyle = 'rgba(255,205,130,0.5)';
  for (let i = 0; i < 34; i += 1) {
    const y = SURFACE_Y + 8 + i * 8;
    const w = 26 + i * 3.4;
    const x = 980 + Math.sin(t * 2.2 + i * 1.9) * (10 + i * 1.6);
    ctx.globalAlpha = 0.5 - i * 0.012;
    ctx.beginPath();
    ctx.ellipse(x, y, w, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Light rays slanting down.
  ctx.fillStyle = 'rgba(160,225,255,0.07)';
  for (let i = 0; i < 6; i += 1) {
    const x = 460 + i * 140 + Math.sin(t * 0.5 + i) * 12;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y); ctx.lineTo(x + 44, SURFACE_Y);
    ctx.lineTo(x - 30, VIEW.height); ctx.lineTo(x - 96, VIEW.height);
    ctx.closePath(); ctx.fill();
  }

  // Ambient fish silhouettes.
  for (const fish of world.ambient) {
    drawFish(ctx, fish.species, fish.x, fish.y + Math.sin(t * 1.6 + fish.phase) * 5,
      fish.size, fish.speed > 0 ? 1 : -1, t + fish.phase, 0.5);
  }

  // Seabed: rocks, coral, seaweed.
  ctx.fillStyle = '#0a2a47';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 80) ctx.lineTo(x, 692 - Math.sin(x * 0.011) * 16);
  ctx.lineTo(VIEW.width, VIEW.height); ctx.closePath(); ctx.fill();
  const weeds = [520, 640, 790, 905, 1040, 1160, 430];
  ctx.strokeStyle = '#1e7a5e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  weeds.forEach((x, i) => {
    for (let s = 0; s < 3; s += 1) {
      ctx.beginPath();
      ctx.moveTo(x + s * 12 - 12, 700);
      ctx.quadraticCurveTo(
        x + s * 12 - 12 + Math.sin(t * 1.4 + i + s) * 14, 648,
        x + s * 12 - 12 + Math.sin(t * 1.4 + i + s + 1) * 22, 606 - s * 14,
      );
      ctx.stroke();
    }
  });
  for (const [x, colour] of [[700, '#e87a8a'], [1010, '#f2a65a'], [580, '#c792ff']]) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 5;
    for (let b = 0; b < 4; b += 1) {
      ctx.beginPath();
      ctx.moveTo(x, 700);
      ctx.quadraticCurveTo(x + (b - 1.5) * 16, 672, x + (b - 1.5) * 26, 650 - (b % 2) * 16);
      ctx.stroke();
    }
  }
  // Bubbles.
  ctx.strokeStyle = 'rgba(210,240,255,0.65)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 22; i += 1) {
    const x = 420 + ((i * 173) % 820);
    const y = VIEW.height - ((t * (16 + (i % 5) * 7) + i * 97) % 270);
    ctx.beginPath();
    ctx.arc(x + Math.sin(t * 3 + i) * 4, y, 2 + (i % 4), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Surface wave line.
  ctx.strokeStyle = 'rgba(220,245,255,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.width; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.045 + t * 2.6) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function pier(ctx, world) {
  const t = world.t;
  // Posts down into the water.
  ctx.fillStyle = '#4c3423';
  for (const x of [36, 150, 264, 372]) ctx.fillRect(x, PIER_DECK_Y, 20, 210);
  ctx.fillStyle = 'rgba(30,20,14,0.35)';
  for (const x of [36, 150, 264, 372]) ctx.fillRect(x, SURFACE_Y + 60, 20, 150);
  // Deck planks.
  for (let x = 0; x < 412; x += 34) {
    ctx.fillStyle = (x / 34) % 2 ? '#7a5233' : '#86603c';
    ctx.fillRect(x, PIER_DECK_Y - 14, 32, 16);
  }
  ctx.fillStyle = '#5d3f27';
  ctx.fillRect(0, PIER_DECK_Y + 2, 412, 10);
  // Lantern post with a warm glow.
  ctx.fillStyle = '#3c2a1c';
  ctx.fillRect(52, PIER_DECK_Y - 128, 8, 116);
  ctx.fillRect(52, PIER_DECK_Y - 128, 34, 7);
  const glow = ctx.createRadialGradient(88, PIER_DECK_Y - 104, 4, 88, PIER_DECK_Y - 104, 84);
  glow.addColorStop(0, 'rgba(255,196,96,0.75)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, PIER_DECK_Y - 190, 180, 180);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(79, PIER_DECK_Y - 118, 18, 26);
  ctx.strokeStyle = '#3c2a1c';
  ctx.lineWidth = 3;
  ctx.strokeRect(79, PIER_DECK_Y - 118, 18, 26);
  // Bucket, crate, coiled rope.
  ctx.fillStyle = '#8a97a5';
  ctx.beginPath();
  ctx.moveTo(128, PIER_DECK_Y - 14); ctx.lineTo(136, PIER_DECK_Y - 44);
  ctx.lineTo(168, PIER_DECK_Y - 44); ctx.lineTo(176, PIER_DECK_Y - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8743f';
  ctx.fillRect(316, PIER_DECK_Y - 52, 52, 38);
  ctx.strokeStyle = '#7a5233';
  ctx.lineWidth = 3;
  ctx.strokeRect(316, PIER_DECK_Y - 52, 52, 38);
  ctx.beginPath();
  ctx.moveTo(316, PIER_DECK_Y - 52); ctx.lineTo(368, PIER_DECK_Y - 14);
  ctx.moveTo(368, PIER_DECK_Y - 52); ctx.lineTo(316, PIER_DECK_Y - 14);
  ctx.stroke();
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(196, PIER_DECK_Y - 16, 26, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  // A caught fish flopping by the bucket when the day is going well.
  if (world.catches.length > 0) {
    const last = world.catches[world.catches.length - 1];
    drawFish(ctx, last.species, 152, PIER_DECK_Y - 50, 44, 1, t * 2, 1);
  }
}

/** Rod tip position: bends toward the fish as tension climbs. */
export function rodTip(world) {
  const bend = world.phase === PHASES.REEL && world.fish
    ? Math.min(1, world.fish.tension / 100) * 46 : 0;
  const chargePull = world.phase === PHASES.CHARGE ? world.power * 30 : 0;
  return { x: 356 + bend * 0.55 - chargePull, y: 300 + bend - chargePull * 0.7 };
}

function angler(ctx, world) {
  const x = ANGLER_X;
  const feetY = PIER_DECK_Y - 14;
  const tip = rodTip(world);
  const handX = x + 44; const handY = feetY - 86;
  // Legs and boots.
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, feetY - 58); ctx.lineTo(x - 14, feetY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, feetY - 58); ctx.lineTo(x + 20, feetY - 4); ctx.stroke();
  ctx.fillStyle = '#22304a';
  ctx.fillRect(x - 26, feetY - 8, 24, 8);
  ctx.fillRect(x + 10, feetY - 8, 24, 8);
  // Jacket torso, leaning into the fight.
  const lean = world.phase === PHASES.REEL ? 8 : 0;
  ctx.strokeStyle = '#c94f4f';
  ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(x, feetY - 56); ctx.lineTo(x + 8 + lean, feetY - 112); ctx.stroke();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + 2, feetY - 74); ctx.lineTo(x + 10 + lean, feetY - 74); ctx.stroke();
  // Arms to the rod grip.
  ctx.strokeStyle = '#b54545';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x + 8 + lean, feetY - 108); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6 + lean, feetY - 100); ctx.lineTo(handX - 16, handY + 16); ctx.stroke();
  // Head, cap, scarf.
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(x + 12 + lean, feetY - 132, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e7fa8';
  ctx.beginPath(); ctx.arc(x + 12 + lean, feetY - 138, 18, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + 12 + lean, feetY - 142, 30, 6);
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 4 + lean, feetY - 116);
  ctx.quadraticCurveTo(x - 22, feetY - 104 + Math.sin(world.t * 3) * 4, x - 34, feetY - 88);
  ctx.stroke();
  // Rod: a bending curve from grip to tip, reel circle at the grip.
  ctx.strokeStyle = '#5d3f27';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(handX - 22, handY + 22);
  ctx.quadraticCurveTo(handX + 52, handY - 52, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#c9d4de';
  ctx.beginPath(); ctx.arc(handX + 2, handY + 12, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d6b7a';
  ctx.beginPath(); ctx.arc(handX + 2, handY + 12, 4, 0, Math.PI * 2); ctx.fill();
  return tip;
}

function lineAndBobber(ctx, world, tip) {
  const phase = world.phase;
  if ([PHASES.TITLE, PHASES.AIM, PHASES.CHARGE, PHASES.SHOP, PHASES.OVER].includes(phase)) {
    if (phase === PHASES.AIM || phase === PHASES.CHARGE) {
      // Aim marker on the water with its zone name.
      const zone = zoneForX(world.aimX);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.ellipse(world.aimX, SURFACE_Y + 4, 46, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(10,30,50,0.72)';
      const label = zone.name;
      ctx.font = 'bold 17px system-ui, sans-serif';
      const w = ctx.measureText(label).width + 22;
      ctx.beginPath();
      ctx.roundRect(world.aimX - w / 2, SURFACE_Y - 52, w, 30, 9);
      ctx.fill();
      ctx.fillStyle = zone.colour;
      ctx.textAlign = 'center';
      ctx.fillText(label, world.aimX, SURFACE_Y - 31);
    }
    return;
  }
  const fish = world.fish;
  const target = phase === PHASES.REEL && fish
    ? { x: fish.x - fish.dir * fish.species.length * 0.4, y: fish.y }
    : { x: world.bobber.x, y: world.bobber.y };
  // The line, sagging when slack, taut under tension.
  const tension = phase === PHASES.REEL && fish ? fish.tension / 100 : 0.15;
  const midX = (tip.x + target.x) / 2;
  const midY = (tip.y + target.y) / 2 + (1 - tension) * 56;
  ctx.strokeStyle = 'rgba(245,250,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();

  if (phase !== PHASES.REEL) {
    const bobY = world.bobber.y + (world.bobber.landed ? Math.sin(world.t * 3.4) * 3 : 0);
    const dip = phase === PHASES.BITE ? 9 : 0;
    ctx.fillStyle = '#e84f4f';
    ctx.beginPath(); ctx.arc(world.bobber.x, bobY + dip, 10, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f6f2e8';
    ctx.beginPath(); ctx.arc(world.bobber.x, bobY + dip, 10, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#33415e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(world.bobber.x, bobY + dip - 10);
    ctx.lineTo(world.bobber.x, bobY + dip - 24);
    ctx.stroke();
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(world.bobber.x, bobY + dip - 27, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  if ((phase === PHASES.WAIT || phase === PHASES.BITE) && fish) {
    drawFish(ctx, fish.species, fish.x, fish.y, fish.species.length * 0.92,
      fish.x < world.bobber.x ? 1 : -1, world.t, 0.92);
  }
  if (phase === PHASES.BITE) {
    const pop = 1 + Math.sin(world.t * 18) * 0.14;
    ctx.save();
    ctx.translate(world.bobber.x, SURFACE_Y - 64);
    ctx.scale(pop, pop);
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b54545';
    ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#7a2410';
    ctx.font = '900 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, 13);
    ctx.restore();
  }
  if (phase === PHASES.REEL && fish) {
    drawFish(ctx, fish.species, fish.x, fish.y, fish.species.length, fish.dir, world.t * 1.7, 1);
  }
}

function particles(ctx, world) {
  ctx.fillStyle = 'rgba(225,246,255,0.92)';
  for (const p of world.particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(220,245,255,0.7)';
  ctx.lineWidth = 2.4;
  for (const r of world.ripples) {
    ctx.globalAlpha = Math.max(0, r.life) * 0.8;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + 4, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, world) {
  sky(ctx, world.t);
  water(ctx, world);
  pier(ctx, world);
  const tip = angler(ctx, world);
  lineAndBobber(ctx, world, tip);
  particles(ctx, world);
}
