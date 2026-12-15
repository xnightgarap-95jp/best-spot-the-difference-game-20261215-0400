// The frame around the pictures: title, the big remaining counter, progress
// dots, the timer bar that reddens under pressure, found markers on both
// panels, the hint circle, the keyboard reticle and the end-of-scene cards.

import { LEFT_PANEL, RIGHT_PANEL, STAGE } from './layout.js';
import { SCREEN, remainingCount } from './state.js';

const CREAM = '#fff3d6';
const GOLD = '#ffb45e';
const INK_PANEL = 'rgba(26,20,54,0.92)';

function text(ctx, value, x, y, size, colour = CREAM, align = 'left', weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function pill(ctx, x, y, w, h, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,184,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawStageBackground(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  gradient.addColorStop(0, '#241d4d');
  gradient.addColorStop(1, '#141126');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
}

export function drawHeader(ctx, game, now) {
  text(ctx, 'Twin Lanterns', 24, 34, 40, CREAM);
  text(ctx, game.level.place, 26, 72, 21, '#cbb8e8', 'left', 400);

  // The counter the whole game is about: how many are still hiding.
  const left = remainingCount(game);
  pill(ctx, 492, 12, 296, 62, left <= 2 && game.screen === SCREEN.PLAYING ? '#7a2a3a' : INK_PANEL);
  text(ctx, `${left} left`, 640, 38, 46, left === 0 ? '#8fe8b0' : GOLD, 'center');
  text(ctx, `of ${game.differences.length} differences`, 640, 64, 17, '#cbb8e8', 'center', 400);

  // Progress dots, one per difference, filled as they are found.
  const total = game.differences.length;
  const spacing = Math.min(30, 280 / total);
  const startX = 640 - ((total - 1) * spacing) / 2;
  for (let i = 0; i < total; i += 1) {
    ctx.beginPath();
    ctx.arc(startX + i * spacing, 94, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < game.found.size ? '#8fe8b0' : 'rgba(255,243,214,0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,184,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Timer: a bar plus a number, both turning red and pulsing under 30 seconds.
  const fraction = Math.max(0, game.timeLeft / game.timeTotal);
  const urgent = game.timeLeft <= 30 && game.screen === SCREEN.PLAYING;
  const pulse = urgent ? 0.75 + 0.25 * Math.sin(now / 160) : 1;
  pill(ctx, 880, 12, 376, 62, INK_PANEL);
  const seconds = Math.ceil(game.timeLeft);
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  text(ctx, clock, 1232, 38, 42, urgent ? `rgba(255,110,110,${pulse})` : CREAM, 'right');
  text(ctx, 'time', 906, 38, 20, '#cbb8e8', 'left', 400);
  ctx.beginPath();
  ctx.roundRect(906, 58, 250, 10, 5);
  ctx.fillStyle = 'rgba(255,243,214,0.18)';
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(906, 58, 250 * fraction, 10, 5);
  ctx.fillStyle = urgent ? '#ff6e6e' : GOLD;
  ctx.fill();

  text(ctx, `Score ${game.score}`, 24, 94, 22, GOLD);
  if (game.streak >= 2) text(ctx, `streak x${game.streak}`, 190, 94, 22, '#8fe8b0');
  text(ctx, `Hints ${'●'.repeat(game.hintsLeft)}${'○'.repeat(Math.max(0, game.level.hints - game.hintsLeft))}  (H)`,
    1256, 94, 21, '#cbb8e8', 'right', 400);
}

export function drawFooter(ctx, game, now) {
  // While a hint circle is up its own label owns the footer pill.
  if (!game.hint && game.message && now < game.messageUntil) {
    pill(ctx, 340, 618, 600, 44, INK_PANEL);
    text(ctx, game.message, 640, 641, 23, CREAM, 'center', 600);
  }
  text(ctx, 'Click a difference in either picture · arrows + Enter to mark · H hint (−10s) · P pause · R restart scene',
    640, 692, 20, '#9d8fc4', 'center', 400);
}

// A found difference gets the same satisfying ring on both pictures: an
// expanding pulse when it lands, then a steady double ring with a tick.
export function drawFoundMarkers(ctx, game, now) {
  for (const origin of [LEFT_PANEL, RIGHT_PANEL]) {
    for (const difference of game.differences) {
      if (!game.found.has(difference.id)) continue;
      const x = origin.x + difference.x;
      const y = origin.y + difference.y;
      const marker = game.markers.find((m) => m.id === difference.id);
      const age = marker ? now - marker.bornAt : 9999;
      if (age < 650) {
        const t = age / 650;
        ctx.beginPath();
        ctx.arc(x, y, difference.r * (0.5 + t * 0.9), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(143,232,176,${1 - t})`;
        ctx.lineWidth = 7 - t * 4;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, difference.r * 0.82, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(143,232,176,0.16)';
      ctx.fill();
      ctx.strokeStyle = '#8fe8b0';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, difference.r * 0.82 + 7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(20,60,40,0.75)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const tickX = x + difference.r * 0.58;
      const tickY = y - difference.r * 0.62;
      ctx.beginPath();
      ctx.arc(tickX, tickY, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#2e9e6b';
      ctx.fill();
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tickX - 6, tickY);
      ctx.lineTo(tickX - 1.5, tickY + 5);
      ctx.lineTo(tickX + 7, tickY - 5);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
}

export function drawHintCircle(ctx, game, now) {
  if (!game.hint) return;
  const breathe = 104 + Math.sin(now / 240) * 8;
  for (const origin of [LEFT_PANEL, RIGHT_PANEL]) {
    ctx.beginPath();
    ctx.arc(origin.x + game.hint.x, origin.y + game.hint.y, breathe, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,210,110,0.95)';
    ctx.lineWidth = 5;
    ctx.setLineDash([16, 12]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(origin.x + game.hint.x, origin.y + game.hint.y, breathe, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,210,110,0.10)';
    ctx.fill();
  }
  pill(ctx, 530, 618, 220, 44, '#7a5410');
  text(ctx, 'HINT — look here', 640, 641, 23, '#ffe9b8', 'center');
}

export function drawMisses(ctx, game, now) {
  for (const miss of game.misses) {
    const age = now - miss.bornAt;
    if (age > 900) continue;
    const origin = miss.side === 'left' ? LEFT_PANEL : RIGHT_PANEL;
    const x = origin.x + miss.x;
    const y = origin.y + miss.y;
    const shake = age < 300 ? Math.sin(age / 28) * 4 : 0;
    ctx.strokeStyle = `rgba(255,90,90,${1 - age / 900})`;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 14 + shake, y - 14);
    ctx.lineTo(x + 14 + shake, y + 14);
    ctx.moveTo(x + 14 + shake, y - 14);
    ctx.lineTo(x - 14 + shake, y + 14);
    ctx.stroke();
  }
}

export function drawReticle(ctx, game) {
  if (!game.reticle.visible || game.screen !== SCREEN.PLAYING) return;
  for (const origin of [LEFT_PANEL, RIGHT_PANEL]) {
    const x = origin.x + game.reticle.x;
    const y = origin.y + game.reticle.y;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,16,48,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    line(ctx, x - 36, y, x - 16, y);
    line(ctx, x + 16, y, x + 36, y);
    line(ctx, x, y - 36, x, y - 16);
    line(ctx, x, y + 16, x, y + 36);
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function card(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(16,12,38,0.58)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.beginPath();
  ctx.roundRect(390, 196, 500, 300, 26);
  ctx.fillStyle = INK_PANEL;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, title, 640, 258, 48, accent, 'center');
  lines.forEach((entry, i) => {
    text(ctx, entry, 640, 322 + i * 42, 26, CREAM, 'center', 500);
  });
}

export function drawOverlay(ctx, game) {
  if (game.screen === SCREEN.TITLE) {
    card(ctx, 'Twin Lanterns', [
      'Two pictures, almost the same.',
      'Find every difference before time runs out.',
      'Click either picture, or arrows + Enter.',
      'Press Enter to start · H for a hint',
    ], GOLD);
  } else if (game.screen === SCREEN.PAUSED) {
    card(ctx, 'Paused', ['The lanterns wait.', 'Press P to keep hunting.'], GOLD);
  } else if (game.screen === SCREEN.COMPLETE) {
    const last = game.levelIndex >= 2;
    card(ctx, last ? 'All scenes clear!' : 'Scene complete!', [
      `${game.level.name} — all ${game.differences.length} found`,
      `Score ${game.score} · best streak x${game.bestStreak}`,
      last ? `Total score ${game.totalScore}` : 'Press Enter for the next scene',
      last ? 'Press Enter to play again' : '',
    ].filter(Boolean), '#8fe8b0');
  } else if (game.screen === SCREEN.TIME_UP) {
    card(ctx, 'Time up', [
      `${remainingCount(game)} differences still hiding`,
      `Found ${game.found.size} of ${game.differences.length} · score ${game.score}`,
      'Press R to try this scene again',
    ], '#ff8f8f');
  }
}
