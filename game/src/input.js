// Keyboard + mouse: one hold/release verb (Space or mouse button), arrows
// to aim, B for the shop, 1-3 to buy, M to mute. Events queue for main.js.

import { VIEW } from './config.js';

export function createInput(canvas) {
  const input = {
    held: false,
    aimX: 820,
    queue: [],
  };
  const press = () => {
    if (!input.held) input.queue.push('press');
    input.held = true;
  };
  const release = () => {
    if (input.held) input.queue.push('release');
    input.held = false;
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      press();
    } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') input.aimX -= 46;
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') input.aimX += 46;
    else if (event.code === 'KeyB') input.queue.push('shop');
    else if (event.code === 'Escape') input.queue.push('close');
    else if (event.code === 'KeyM') input.queue.push('mute');
    else if (event.code === 'Digit1') input.queue.push('buy0');
    else if (event.code === 'Digit2') input.queue.push('buy1');
    else if (event.code === 'Digit3') input.queue.push('buy2');
    else if (event.code === 'KeyR') input.queue.push('restart');
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') release();
  });

  const toGameX = (event) => {
    const rect = canvas.getBoundingClientRect();
    return ((event.clientX - rect.left) / rect.width) * VIEW.width;
  };
  canvas.addEventListener('pointermove', (event) => { input.aimX = toGameX(event); });
  canvas.addEventListener('pointerdown', (event) => {
    input.aimX = toGameX(event);
    press();
  });
  window.addEventListener('pointerup', release);
  window.addEventListener('blur', () => { input.held = false; });
  return input;
}
