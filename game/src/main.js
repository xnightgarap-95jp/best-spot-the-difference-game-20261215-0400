// Twin Lanterns — boot, the render loop, and fitting the 1280 x 720 stage to
// the window. The pictures, rules, input and sound live in their own files;
// this one only wires them together and draws each frame in order.

import { LEFT_PANEL, RIGHT_PANEL, STAGE } from './layout.js';
import { createGame, startLevel, stepClock } from './state.js';
import { drawPanel } from './render-scene.js';
import {
  drawFooter, drawFoundMarkers, drawHeader, drawHintCircle, drawMisses,
  drawOverlay, drawReticle, drawStageBackground,
} from './render-hud.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { playTick, playTimeUp } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const game = createGame();

function announce(message) {
  status.textContent = message;
}

// The title screen sits over a live harbour scene, so the first thing a
// player sees is the two pictures they are about to compare.
startLevel(game, 0, performance.now());
game.screen = 'title';
game.message = '';

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) stageShot(shotName, game);

attachInput(canvas, game, announce);

function fitCanvasToWindow() {
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.width = STAGE.width;
  canvas.height = STAGE.height;
  canvas.style.width = `${Math.floor(STAGE.width * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE.height * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - STAGE.width * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - STAGE.height * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}

window.addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();

function drawPanelAt(origin, items) {
  ctx.save();
  ctx.translate(origin.x, origin.y);
  drawPanel(ctx, game.level, items);
  ctx.restore();
}

let previousFrameAt = performance.now();

function frame(now) {
  const deltaSeconds = Math.min(0.1, (now - previousFrameAt) / 1000);
  previousFrameAt = now;
  const clockEvent = stepClock(game, deltaSeconds, now);
  if (clockEvent === 'tick') playTick();
  if (clockEvent === 'time-up') {
    playTimeUp();
    announce(game.message);
  }
  const drawNow = game.frozen ? game.frozenNow : now;
  drawStageBackground(ctx);
  drawPanelAt(LEFT_PANEL, game.leftItems);
  drawPanelAt(RIGHT_PANEL, game.rightItems);
  drawFoundMarkers(ctx, game, drawNow);
  drawHintCircle(ctx, game, drawNow);
  drawMisses(ctx, game, drawNow);
  drawReticle(ctx, game);
  drawHeader(ctx, game, drawNow);
  drawFooter(ctx, game, drawNow);
  drawOverlay(ctx, game);
  // Keep drawing even when frozen for a screenshot: the clock and animations
  // hold still via drawNow, but a resize clears the canvas and needs a redraw.
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// A small handle for play-testing: the live state and the same entry points a
// player's click uses, so an automated check can prove a find registers.
window.__twinLanterns = { game, startLevel, stageShot };
