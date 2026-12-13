// Hand-drawn fish: one painter, eight species told apart by body shape,
// pattern and palette. Fish face +x; flip with dir = -1.

function bodyPath(ctx, len, tall) {
  ctx.beginPath();
  ctx.moveTo(len * 0.52, 0);
  ctx.bezierCurveTo(len * 0.28, -tall * 0.62, -len * 0.22, -tall * 0.58, -len * 0.46, -tall * 0.1);
  ctx.bezierCurveTo(-len * 0.5, 0, -len * 0.5, 0, -len * 0.46, tall * 0.1);
  ctx.bezierCurveTo(-len * 0.22, tall * 0.58, len * 0.28, tall * 0.62, len * 0.52, 0);
  ctx.closePath();
}

function tailFin(ctx, len, tall, wag, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.66, -tall * 0.62 + wag, -len * 0.72, -tall * 0.66 + wag);
  ctx.quadraticCurveTo(-len * 0.58, 0, -len * 0.72, tall * 0.66 + wag);
  ctx.quadraticCurveTo(-len * 0.66, tall * 0.62 + wag, -len * 0.42, 0);
  ctx.fill();
}

function drawPattern(ctx, species, len, tall) {
  ctx.save();
  bodyPath(ctx, len, tall);
  ctx.clip();
  ctx.fillStyle = species.stripe;
  if (species.pattern === 'stripes') {
    for (let i = 0; i < 6; i += 1) {
      const x = len * (0.34 - i * 0.14);
      ctx.beginPath();
      ctx.moveTo(x, -tall * 0.6);
      ctx.quadraticCurveTo(x - len * 0.05, 0, x, tall * 0.6);
      ctx.lineTo(x + len * 0.045, tall * 0.6);
      ctx.quadraticCurveTo(x - len * 0.005, 0, x + len * 0.045, -tall * 0.6);
      ctx.fill();
    }
  } else if (species.pattern === 'band') {
    ctx.globalAlpha = 0.55;
    ctx.fillRect(-len * 0.05, -tall * 0.62, len * 0.16, tall * 1.24);
    ctx.globalAlpha = 1;
  } else if (species.pattern === 'spots') {
    const spots = [[0.3, -0.2], [0.12, 0.14], [-0.04, -0.3], [-0.2, 0.05], [0.38, 0.18], [-0.32, -0.18], [0.02, 0.34]];
    for (const [fx, fy] of spots) {
      ctx.beginPath();
      ctx.arc(len * fx, tall * fy, tall * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'koi') {
    ctx.fillStyle = '#fff6e0';
    for (const [fx, fy, r] of [[0.26, -0.14, 0.2], [-0.08, 0.16, 0.24], [-0.34, -0.1, 0.16]]) {
      ctx.beginPath();
      ctx.ellipse(len * fx, tall * fy, tall * r, tall * r * 0.7, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'armour') {
    ctx.strokeStyle = species.stripe;
    ctx.lineWidth = tall * 0.07;
    for (let i = 0; i < 5; i += 1) {
      const x = len * (0.3 - i * 0.17);
      ctx.beginPath();
      ctx.moveTo(x, -tall * 0.55);
      ctx.quadraticCurveTo(x + len * 0.04, 0, x, tall * 0.55);
      ctx.stroke();
    }
  } else if (species.pattern === 'eel') {
    ctx.globalAlpha = 0.8;
    ctx.fillRect(-len * 0.5, -tall * 0.14, len, tall * 0.16);
    ctx.globalAlpha = 1;
  }
  // Belly light.
  const belly = ctx.createLinearGradient(0, 0, 0, tall * 0.62);
  belly.addColorStop(0, 'rgba(255,255,255,0)');
  belly.addColorStop(1, species.belly);
  ctx.fillStyle = belly;
  ctx.fillRect(-len * 0.55, 0, len * 1.1, tall * 0.65);
  ctx.restore();
}

/**
 * Draw one fish centred at (x, y). `length` in pixels, `dir` 1 faces right,
 * `t` animates the tail, `alpha` for underwater silhouettes.
 */
export function drawFish(ctx, species, x, y, length, dir, t, alpha = 1) {
  const eel = species.pattern === 'eel';
  const tall = length * (eel ? 0.2 : species.pattern === 'armour' ? 0.34 : 0.42);
  const wag = Math.sin(t * 9 + x * 0.02) * tall * 0.22;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  if (eel) ctx.rotate(Math.sin(t * 4 + x * 0.01) * 0.08);

  tailFin(ctx, length, tall, wag, species.fin);
  // Dorsal fin.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(length * 0.16, -tall * 0.5);
  ctx.quadraticCurveTo(-length * 0.08, -tall * 0.98, -length * 0.3, -tall * 0.44);
  ctx.quadraticCurveTo(-length * 0.05, -tall * 0.62, length * 0.16, -tall * 0.5);
  ctx.fill();

  const grad = ctx.createLinearGradient(0, -tall * 0.62, 0, tall * 0.62);
  grad.addColorStop(0, species.body);
  grad.addColorStop(1, species.belly);
  bodyPath(ctx, length, tall);
  ctx.fillStyle = grad;
  ctx.fill();
  drawPattern(ctx, species, length, tall);

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.ellipse(length * 0.16, tall * 0.22, length * 0.11, tall * 0.16, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,55,0.35)';
  ctx.lineWidth = Math.max(1.5, tall * 0.045);
  ctx.beginPath();
  ctx.arc(length * 0.3, 0, tall * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(length * 0.38, -tall * 0.16, tall * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16222e';
  ctx.beginPath();
  ctx.arc(length * 0.4, -tall * 0.16, tall * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,55,0.5)';
  ctx.beginPath();
  ctx.arc(length * 0.5, tall * 0.06, tall * 0.09, 0.4, 2.2);
  ctx.stroke();
  if (species.pattern === 'koi') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(length * 0.48, tall * 0.08 * s);
      ctx.quadraticCurveTo(length * 0.62, tall * 0.2 * s, length * 0.58, tall * 0.34 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}
