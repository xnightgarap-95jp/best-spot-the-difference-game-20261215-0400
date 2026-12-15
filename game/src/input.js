// Mouse and keyboard. A click in either picture marks that spot; the arrow
// keys move a reticle shown on both pictures at once, and Enter marks it, so
// the whole hunt is playable without a mouse.

import { STAGE, panelPointAt } from './layout.js';
import { SCREEN, markAt, startLevel, useHint } from './state.js';
import { playFind, playHint, playMiss, playWin } from './audio.js';

const RETICLE_STEP = 18;
const RETICLE_FAST_STEP = 54;

export function attachInput(canvas, game, announce) {
  function stagePoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
      y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
    };
  }

  function settle(result, now) {
    if (result === 'found') {
      playFind(game.streak);
      announce(game.message);
      if (game.screen === SCREEN.COMPLETE) playWin();
    } else if (result === 'miss') {
      playMiss();
      announce(game.message);
    }
    return now;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const now = performance.now();
    if (game.screen === SCREEN.TITLE) {
      startLevel(game, 0, now);
      announce(game.message);
      return;
    }
    if (game.screen === SCREEN.COMPLETE) {
      startLevel(game, game.levelIndex >= 2 ? 0 : game.levelIndex + 1, now);
      return;
    }
    const point = stagePoint(event);
    const panel = panelPointAt(point.x, point.y);
    if (!panel) return;
    game.reticle = { x: panel.x, y: panel.y, visible: false };
    settle(markAt(game, panel.x, panel.y, panel.side, now), now);
  });

  window.addEventListener('keydown', (event) => {
    const now = performance.now();
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) event.preventDefault();

    if (game.screen === SCREEN.TITLE && (key === 'Enter' || key === ' ')) {
      startLevel(game, 0, now);
      announce(game.message);
      return;
    }
    if (game.screen === SCREEN.COMPLETE && key === 'Enter') {
      startLevel(game, game.levelIndex >= 2 ? 0 : game.levelIndex + 1, now);
      announce(game.message);
      return;
    }
    if (key === 'p' || key === 'P' || key === 'Escape') {
      if (game.screen === SCREEN.PLAYING) game.screen = SCREEN.PAUSED;
      else if (game.screen === SCREEN.PAUSED) game.screen = SCREEN.PLAYING;
      return;
    }
    if (key === 'r' || key === 'R') {
      startLevel(game, game.levelIndex, now);
      announce(game.message);
      return;
    }
    if (game.screen !== SCREEN.PLAYING) return;

    const step = event.shiftKey ? RETICLE_FAST_STEP : RETICLE_STEP;
    if (key.startsWith('Arrow')) {
      game.reticle.visible = true;
      if (key === 'ArrowLeft') game.reticle.x -= step;
      if (key === 'ArrowRight') game.reticle.x += step;
      if (key === 'ArrowUp') game.reticle.y -= step;
      if (key === 'ArrowDown') game.reticle.y += step;
      game.reticle.x = Math.max(8, Math.min(592, game.reticle.x));
      game.reticle.y = Math.max(8, Math.min(484, game.reticle.y));
    } else if (key === 'Enter' || key === ' ') {
      game.reticle.visible = true;
      settle(markAt(game, game.reticle.x, game.reticle.y, 'left', now), now);
    } else if (key === 'h' || key === 'H') {
      if (useHint(game, now)) {
        playHint();
        announce(game.message);
      }
    } else if (key >= '1' && key <= '3') {
      startLevel(game, Number(key) - 1, now);
      announce(game.message);
    }
  });
}
