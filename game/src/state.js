// Game rules and state: levels, timer, scoring, streaks, hints and the
// misclick penalty. Rendering and input read this state; only the functions
// here change it, so the screenshot staging can set up a real mid-game frame
// by calling the same markDifference a player's click calls.

import { LEVELS } from './scenes.js';
import { DIFFERENCES, buildPanelItems } from './differences.js';

export const SCREEN = { TITLE: 'title', PLAYING: 'playing', PAUSED: 'paused', COMPLETE: 'complete', TIME_UP: 'time-up' };

export function createGame() {
  return {
    screen: SCREEN.TITLE,
    levelIndex: 0,
    level: LEVELS[0],
    differences: DIFFERENCES[LEVELS[0].id],
    leftItems: [],
    rightItems: [],
    found: new Set(),
    score: 0,
    totalScore: 0,
    streak: 0,
    bestStreak: 0,
    misclicks: 0,
    hintsLeft: 0,
    hint: null, // { x, y, until } in panel coordinates, area only
    timeLeft: 0,
    timeTotal: 1,
    message: '',
    messageUntil: 0,
    markers: [], // { id, x, y, r, bornAt } satisfying ring animations
    misses: [], // { x, y, side, bornAt } red crosses
    reticle: { x: 300, y: 246, visible: false },
    lastTickSecond: -1,
    frozen: false, // screenshot staging: time and animations hold still
    frozenNow: 0,
  };
}

export function startLevel(game, levelIndex, now) {
  game.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
  game.level = LEVELS[game.levelIndex];
  game.differences = DIFFERENCES[game.level.id];
  game.leftItems = buildPanelItems(game.level, 'left');
  game.rightItems = buildPanelItems(game.level, 'right');
  game.found = new Set();
  game.score = 0;
  game.streak = 0;
  game.misclicks = 0;
  game.hintsLeft = game.level.hints;
  game.hint = null;
  game.timeLeft = game.level.seconds;
  game.timeTotal = game.level.seconds;
  game.markers = [];
  game.misses = [];
  game.message = `${game.level.name} — find ${game.differences.length} differences`;
  game.messageUntil = now + 3200;
  game.screen = SCREEN.PLAYING;
  game.lastTickSecond = -1;
}

export function remainingCount(game) {
  return game.differences.length - game.found.size;
}

// A click (or reticle mark) at panel coordinates. The nearest unfound
// difference inside its radius wins; anything else is a misclick that costs
// five seconds and the streak. Returns 'found', 'miss' or 'ignored'.
export function markAt(game, x, y, side, now) {
  if (game.screen !== SCREEN.PLAYING) return 'ignored';
  let nearest = null;
  let nearestDistance = Infinity;
  for (const difference of game.differences) {
    if (game.found.has(difference.id)) continue;
    const distance = Math.hypot(x - difference.x, y - difference.y);
    if (distance <= difference.r && distance < nearestDistance) {
      nearest = difference;
      nearestDistance = distance;
    }
  }
  if (!nearest) {
    game.misclicks += 1;
    game.streak = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.misses.push({ x, y, side, bornAt: now });
    game.message = 'Not there — minus 5 seconds';
    game.messageUntil = now + 1600;
    return 'miss';
  }
  game.found.add(nearest.id);
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const gained = 100 + (game.streak - 1) * 25;
  game.score += gained;
  game.markers.push({ id: nearest.id, x: nearest.x, y: nearest.y, r: nearest.r, bornAt: now });
  game.hint = null;
  game.message = game.streak >= 3
    ? `${nearest.label} · streak x${game.streak} (+${gained})`
    : `${nearest.label} (+${gained})`;
  game.messageUntil = now + 2200;
  if (remainingCount(game) === 0) completeLevel(game, now);
  return 'found';
}

export function completeLevel(game, now) {
  const timeBonus = Math.round(game.timeLeft) * 2;
  game.score += timeBonus;
  game.totalScore += game.score;
  game.screen = SCREEN.COMPLETE;
  game.message = `Scene complete · time bonus +${timeBonus}`;
  game.messageUntil = now + 6000;
}

// A hint points at the neighbourhood, never the exact spot: the circle is
// offset from the difference and wide enough to still need a proper look.
export function useHint(game, now) {
  if (game.screen !== SCREEN.PLAYING || game.hintsLeft <= 0) return false;
  const unfound = game.differences.filter((d) => !game.found.has(d.id));
  if (unfound.length === 0) return false;
  const target = unfound[game.misclicks % unfound.length];
  game.hintsLeft -= 1;
  game.timeLeft = Math.max(0, game.timeLeft - 10);
  game.hint = {
    x: Math.max(70, Math.min(530, target.x + 46)),
    y: Math.max(70, Math.min(422, target.y - 38)),
    until: now + 3000,
  };
  game.message = 'Hint: look inside the dashed circle (−10s)';
  game.messageUntil = now + 2200;
  return true;
}

// Advance the clock. Returns 'tick' on the last ten seconds so the caller can
// play the pressure tick, 'time-up' when the clock runs out, else null.
export function stepClock(game, deltaSeconds, now) {
  if (game.screen !== SCREEN.PLAYING || game.frozen) return null;
  game.timeLeft = Math.max(0, game.timeLeft - deltaSeconds);
  game.misses = game.misses.filter((miss) => now - miss.bornAt < 900);
  if (game.hint && now > game.hint.until) game.hint = null;
  if (game.timeLeft <= 0) {
    game.screen = SCREEN.TIME_UP;
    game.message = `Time up — ${remainingCount(game)} still hiding`;
    game.messageUntil = now + 6000;
    return 'time-up';
  }
  const whole = Math.ceil(game.timeLeft);
  if (whole <= 10 && whole !== game.lastTickSecond) {
    game.lastTickSecond = whole;
    return 'tick';
  }
  return null;
}
