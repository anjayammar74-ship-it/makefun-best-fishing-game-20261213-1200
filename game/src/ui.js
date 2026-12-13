// Interface over the water: HUD pills, the catch log, contextual prompts,
// and the title / catch card / tackle shop / day ledger panels.

import { PHASES, RARITY_COLOURS, SPECIES, UPGRADES, VIEW } from './config.js';
import { drawFish } from './fish-art.js';
import { bestCatch, comboMultiplier, dayGrade, totalCatchValue } from './world.js';

const FONT = 'system-ui, sans-serif';

function pill(ctx, x, y, label, value, colour) {
  ctx.font = `bold 15px ${FONT}`;
  const w = ctx.measureText(`${label} ${value}`).width + 34;
  ctx.fillStyle = 'rgba(9,28,48,0.78)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 38, 19); ctx.fill();
  ctx.strokeStyle = 'rgba(160,215,245,0.45)';
  ctx.lineWidth = 1.6; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fc6dd';
  ctx.fillText(label, x + 15, y + 25);
  ctx.fillStyle = colour;
  ctx.fillText(value, x + 15 + ctx.measureText(`${label} `).width, y + 25);
  return w;
}

function hud(ctx, world) {
  let x = 18;
  const secs = Math.ceil(world.timeLeft);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  x += pill(ctx, x, 16, 'DAY', clock, world.timeLeft <= 10 ? '#ff8a7a' : '#fff') + 10;
  x += pill(ctx, x, 16, 'COINS', `${world.coins}`, '#ffd34d') + 10;
  x += pill(ctx, x, 16, 'CAUGHT', `${world.catches.length}`, '#7fd4a8') + 10;
  if (world.combo > 0) {
    pill(ctx, x, 16, 'COMBO', `x${comboMultiplier(world).toFixed(2)} (${world.combo})`, '#ffb3e2');
  }
  ctx.textAlign = 'right';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillStyle = 'rgba(235,248,255,0.92)';
  ctx.fillText(world.muted ? 'M sound off' : 'B shop · M mute', VIEW.width - 18, 40);
}

/** The day's catch log: always visible while fishing, worth totalled. */
function catchLog(ctx, world) {
  const w = 248; const x = VIEW.width - w - 16; const y = 64;
  const rows = world.catches.slice(-5).reverse();
  const h = 74 + Math.max(1, rows.length) * 30;
  ctx.fillStyle = 'rgba(9,28,48,0.78)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(160,215,245,0.45)';
  ctx.lineWidth = 1.6; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = `900 17px ${FONT}`;
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText('CATCH LOG', x + 16, y + 28);
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillStyle = '#9fc6dd';
  ctx.fillText(`day's worth ${totalCatchValue(world)} coins`, x + 16, y + 50);
  if (rows.length === 0) {
    ctx.fillStyle = '#cfe6f2';
    ctx.font = `15px ${FONT}`;
    ctx.fillText('No fish yet — first cast!', x + 16, y + 84);
    return;
  }
  rows.forEach((c, i) => {
    const ry = y + 84 + i * 30;
    drawFish(ctx, c.species, x + 34, ry - 5, 46, 1, world.t, 1);
    ctx.font = `bold 14.5px ${FONT}`;
    ctx.fillStyle = RARITY_COLOURS[c.species.rarityRank];
    ctx.fillText(c.species.name, x + 66, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd34d';
    ctx.fillText(`+${c.coins}`, x + w - 14, ry);
    ctx.textAlign = 'left';
  });
}

function prompt(ctx, world) {
  const prompts = {
    [PHASES.AIM]: 'Mouse / ← → aim · HOLD Space or mouse to charge · B tackle shop',
    [PHASES.CHARGE]: 'Release to cast! Farther water holds rarer fish',
    [PHASES.CAST]: 'Nice cast…',
    [PHASES.WAIT]: 'Wait for the splash and the ! — striking early scares it',
    [PHASES.BITE]: 'BITE! Press Space or click NOW!',
    [PHASES.REEL]: 'HOLD to reel in the green zone · RELEASE when it surges',
    [PHASES.CAUGHT]: 'Space / click to cast again · B tackle shop',
  };
  const text = world.messageT > 0 ? world.message : prompts[world.phase];
  if (!text) return;
  ctx.font = `bold 19px ${FONT}`;
  const w = ctx.measureText(text).width + 44;
  const x = (VIEW.width - w) / 2; const y = VIEW.height - 54;
  ctx.fillStyle = world.phase === PHASES.BITE ? 'rgba(150,44,20,0.92)' : 'rgba(9,28,48,0.85)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 40, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,227,163,0.65)';
  ctx.lineWidth = 1.8; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6e0';
  ctx.fillText(text, VIEW.width / 2, y + 27);
}

function powerBar(ctx, world) {
  if (world.phase !== PHASES.CHARGE) return;
  const w = 420; const x = (VIEW.width - w) / 2; const y = 76;
  ctx.fillStyle = 'rgba(9,28,48,0.85)';
  ctx.beginPath(); ctx.roundRect(x - 14, y - 34, w + 28, 74, 14); ctx.fill();
  ctx.font = `900 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText('CAST POWER — release to throw', VIEW.width / 2, y - 12);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd4a8'); grad.addColorStop(0.6, '#ffd34d'); grad.addColorStop(1, '#ff7a5d');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 20, 10); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(20, w * world.power), 20, 10); ctx.fill();
}

function tensionBar(ctx, world) {
  if (world.phase !== PHASES.REEL || !world.fish) return;
  const fish = world.fish;
  const w = 520; const x = (VIEW.width - w) / 2; const y = 104;
  ctx.fillStyle = 'rgba(9,28,48,0.88)';
  ctx.beginPath(); ctx.roundRect(x - 16, y - 40, w + 32, 108, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(160,215,245,0.5)';
  ctx.lineWidth = 1.6; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `900 19px ${FONT}`;
  ctx.fillStyle = RARITY_COLOURS[fish.species.rarityRank];
  ctx.fillText(
    `${fish.species.name} · ${fish.weightKg.toFixed(1)} kg${fish.surging > 0 ? ' — IT SURGES!' : ''}`,
    VIEW.width / 2, y - 14,
  );
  // Tension track with the sweet green zone.
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 22, 11); ctx.fill();
  ctx.fillStyle = 'rgba(90,220,140,0.75)';
  ctx.fillRect(x + w * 0.32, y, w * 0.46, 22);
  ctx.fillStyle = 'rgba(255,90,70,0.8)';
  ctx.fillRect(x + w * 0.86, y, w * 0.14, 22);
  const tx = x + w * Math.min(1, fish.tension / 100);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(tx, y - 6); ctx.lineTo(tx - 9, y - 20); ctx.lineTo(tx + 9, y - 20);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(tx - 2.5, y, 5, 22);
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillStyle = '#9fc6dd';
  ctx.fillText('LINE TENSION', x + 52, y + 42);
  // Distance-to-pier progress.
  const progress = 1 - Math.max(0, fish.dist) / 100;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.roundRect(x + 130, y + 32, w - 130, 12, 6); ctx.fill();
  ctx.fillStyle = '#5fb8e8';
  ctx.beginPath(); ctx.roundRect(x + 130, y + 32, Math.max(12, (w - 130) * progress), 12, 6); ctx.fill();
  ctx.fillStyle = '#cfe6f2';
  ctx.textAlign = 'right';
  ctx.fillText('TO PIER', VIEW.width / 2 + w / 2, y + 42);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8,24,44,0.9)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,227,163,0.7)';
  ctx.lineWidth = 2.4; ctx.stroke();
}

function titleScreen(ctx, world) {
  const w = 760; const h = 520;
  const x = (VIEW.width - w) / 2; const y = 84;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.font = `900 64px ${FONT}`;
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText('TIDE LEDGER', VIEW.width / 2, y + 84);
  ctx.font = `italic 21px ${FONT}`;
  ctx.fillStyle = '#9fc6dd';
  ctx.fillText('Ninety seconds of sunset. Every fish goes in the ledger.', VIEW.width / 2, y + 120);
  const steps = [
    ['1  CAST', 'Aim with mouse, hold to charge, release. Far = rarer.'],
    ['2  HOOK', 'Wait for the ! then strike fast — perfect pays 1.5x.'],
    ['3  REEL', 'Hold in the green zone; ease off on surges or SNAP!'],
    ['4  SPEND', 'Press B: rod, line and lure upgrades earn coins back.'],
  ];
  steps.forEach(([head, body], i) => {
    const sy = y + 168 + i * 52;
    ctx.textAlign = 'left';
    ctx.font = `900 20px ${FONT}`;
    ctx.fillStyle = '#7fd4a8';
    ctx.fillText(head, x + 64, sy);
    ctx.font = `19px ${FONT}`;
    ctx.fillStyle = '#eaf6fc';
    ctx.fillText(body, x + 196, sy);
  });
  // Rarity parade.
  SPECIES.forEach((species, i) => {
    const fx = x + 92 + i * 82;
    drawFish(ctx, species, fx, y + 412, 68, 1, world.t + i, 1);
    ctx.textAlign = 'center';
    ctx.font = `bold 12.5px ${FONT}`;
    ctx.fillStyle = RARITY_COLOURS[species.rarityRank];
    ctx.fillText(species.rarity, fx, y + 448);
  });
  const pulse = 0.75 + 0.25 * Math.sin(world.t * 4);
  ctx.font = `900 26px ${FONT}`;
  ctx.fillStyle = `rgba(255,211,77,${pulse})`;
  ctx.fillText('Press SPACE or click to start fishing', VIEW.width / 2, y + 492);
}

function caughtCard(ctx, world) {
  const c = world.lastCatch;
  if (!c) return;
  const w = 560; const h = 330;
  const x = (VIEW.width - w) / 2; const y = 150;
  const pop = Math.min(1, world.phaseT * 4);
  ctx.save();
  ctx.translate(VIEW.width / 2, y + h / 2);
  ctx.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop);
  ctx.translate(-VIEW.width / 2, -(y + h / 2));
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.font = `900 30px ${FONT}`;
  ctx.fillStyle = '#7fd4a8';
  ctx.fillText(c.perfect ? 'PERFECT CATCH!' : 'CAUGHT!', VIEW.width / 2, y + 52);
  drawFish(ctx, c.species, VIEW.width / 2, y + 140, Math.min(300, c.species.length * 2.1), 1, world.t * 1.4, 1);
  ctx.font = `900 34px ${FONT}`;
  ctx.fillStyle = RARITY_COLOURS[c.species.rarityRank];
  ctx.fillText(c.species.name, VIEW.width / 2, y + 228);
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillStyle = '#eaf6fc';
  ctx.fillText(
    `${c.species.rarity} · ${c.weightKg.toFixed(2)} kg · ${c.zone.name}`,
    VIEW.width / 2, y + 262,
  );
  ctx.font = `900 30px ${FONT}`;
  ctx.fillStyle = '#ffd34d';
  ctx.fillText(`+${c.coins} coins   combo x${comboMultiplier(world).toFixed(2)}`, VIEW.width / 2, y + 304);
  ctx.restore();
}

function shopScreen(ctx, world) {
  const w = 880; const h = 470;
  const x = (VIEW.width - w) / 2; const y = 112;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.font = `900 40px ${FONT}`;
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText('TACKLE SHOP', VIEW.width / 2, y + 62);
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillStyle = '#ffd34d';
  ctx.fillText(`You have ${world.coins} coins · the day waits while you shop`, VIEW.width / 2, y + 98);
  UPGRADES.forEach((track, i) => {
    const level = world.upgrades[track.id];
    const cx = x + 36 + i * 278; const cy = y + 128; const cw = 252; const ch = 252;
    const maxed = level >= track.costs.length;
    const afford = !maxed && world.coins >= track.costs[level];
    ctx.fillStyle = afford ? 'rgba(28,74,104,0.95)' : 'rgba(18,42,66,0.95)';
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 18); ctx.fill();
    ctx.strokeStyle = afford ? '#7fd4a8' : 'rgba(140,180,205,0.5)';
    ctx.lineWidth = 2.2; ctx.stroke();
    ctx.font = `900 24px ${FONT}`;
    ctx.fillStyle = '#fff6e0';
    ctx.fillText(track.name, cx + cw / 2, cy + 44);
    // Level pips.
    for (let p = 0; p < 3; p += 1) {
      ctx.fillStyle = p < level ? '#ffd34d' : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(cx + cw / 2 - 34 + p * 34, cy + 76, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillStyle = '#9fc6dd';
    ctx.fillText(track.levels[level], cx + cw / 2, cy + 116);
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = '#eaf6fc';
    ctx.fillText(track.blurb, cx + cw / 2, cy + 146);
    if (maxed) {
      ctx.font = `900 22px ${FONT}`;
      ctx.fillStyle = '#7fd4a8';
      ctx.fillText('MAXED OUT', cx + cw / 2, cy + 204);
    } else {
      ctx.font = `900 26px ${FONT}`;
      ctx.fillStyle = afford ? '#ffd34d' : '#ff8a7a';
      ctx.fillText(`${track.costs[level]} coins`, cx + cw / 2, cy + 198);
      ctx.font = `bold 17px ${FONT}`;
      ctx.fillStyle = '#cfe6f2';
      ctx.fillText(`press ${i + 1} to buy`, cx + cw / 2, cy + 228);
    }
  });
  ctx.font = `bold 19px ${FONT}`;
  ctx.fillStyle = '#eaf6fc';
  ctx.fillText('Press B or Esc to head back to the pier', VIEW.width / 2, y + h - 30);
}

function ledgerScreen(ctx, world) {
  const w = 700; const h = 540;
  const x = (VIEW.width - w) / 2; const y = 76;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.font = `900 44px ${FONT}`;
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText("THE DAY'S LEDGER", VIEW.width / 2, y + 66);
  ctx.font = `900 26px ${FONT}`;
  ctx.fillStyle = '#7fd4a8';
  ctx.fillText(dayGrade(world), VIEW.width / 2, y + 108);
  const rows = [...world.catches].sort((a, b) => b.coins - a.coins).slice(0, 6);
  if (rows.length === 0) {
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = '#eaf6fc';
    ctx.fillText('An empty bucket, but a fine sunset.', VIEW.width / 2, y + 180);
  }
  rows.forEach((c, i) => {
    const ry = y + 158 + i * 46;
    drawFish(ctx, c.species, x + 92, ry - 7, 72, 1, world.t + i, 1);
    ctx.textAlign = 'left';
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillStyle = RARITY_COLOURS[c.species.rarityRank];
    ctx.fillText(`${c.species.name}${c.perfect ? ' ★' : ''}`, x + 152, ry);
    ctx.font = `18px ${FONT}`;
    ctx.fillStyle = '#9fc6dd';
    ctx.fillText(`${c.weightKg.toFixed(2)} kg`, x + 440, ry);
    ctx.textAlign = 'right';
    ctx.font = `900 20px ${FONT}`;
    ctx.fillStyle = '#ffd34d';
    ctx.fillText(`+${c.coins}`, x + w - 52, ry);
  });
  const best = bestCatch(world);
  ctx.textAlign = 'center';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillStyle = '#eaf6fc';
  ctx.fillText(
    `${world.catches.length} caught · ${world.escaped} escaped · best combo ${world.bestCombo}`
    + (best ? ` · best fish ${best.species.name}` : ''),
    VIEW.width / 2, y + h - 104,
  );
  ctx.font = `900 34px ${FONT}`;
  ctx.fillStyle = '#ffd34d';
  ctx.fillText(`Day's worth: ${totalCatchValue(world)} coins`, VIEW.width / 2, y + h - 58);
  ctx.font = `900 21px ${FONT}`;
  ctx.fillStyle = '#7fd4a8';
  ctx.fillText('Press SPACE or click to fish another day', VIEW.width / 2, y + h - 22);
}

export function drawUi(ctx, world) {
  if (world.phase === PHASES.TITLE) { titleScreen(ctx, world); return; }
  hud(ctx, world);
  catchLog(ctx, world);
  powerBar(ctx, world);
  tensionBar(ctx, world);
  if (world.phase === PHASES.CAUGHT) caughtCard(ctx, world);
  if (world.phase === PHASES.SHOP) shopScreen(ctx, world);
  if (world.phase === PHASES.OVER) ledgerScreen(ctx, world);
  else prompt(ctx, world);
}
