// Screenshot staging behind ?shot=cover|level2|hint|complete. Each scene is a
// real game state reached by starting a level and marking real differences
// through markAt, then freezing the clock so the frame is identical on every
// load. Nothing here draws anything the game itself would not draw.

import { SCREEN, markAt, startLevel, useHint } from './state.js';

const FROZEN_NOW = 100000;

function findDifferences(game, indexes) {
  for (const index of indexes) {
    const difference = game.differences[index];
    markAt(game, difference.x, difference.y, 'left', FROZEN_NOW - 4000);
  }
  // Markers land long before the frozen frame, so rings sit steady, not mid-pulse.
  for (const marker of game.markers) marker.bornAt = FROZEN_NOW - 4000;
}

export function stageShot(name, game) {
  game.frozen = true;
  game.frozenNow = FROZEN_NOW;
  if (name === 'level2') {
    startLevel(game, 1, FROZEN_NOW - 5000);
    findDifferences(game, [0, 1, 4, 6]);
    game.timeLeft = 97;
    game.message = 'a butterfly changed its wings · streak x4';
    game.messageUntil = FROZEN_NOW + 60000;
  } else if (name === 'hint') {
    startLevel(game, 2, FROZEN_NOW - 5000);
    findDifferences(game, [1, 3, 4, 6, 8]);
    game.timeLeft = 24;
    game.misclicks = 2; // aims the hint at a still-unfound difference
    useHint(game, FROZEN_NOW - 200);
    game.timeLeft = 24;
    game.hint.until = FROZEN_NOW + 60000;
    game.message = 'Hint: look inside the dashed circle (−10s)';
    game.messageUntil = FROZEN_NOW + 60000;
  } else if (name === 'complete') {
    startLevel(game, 2, FROZEN_NOW - 5000);
    findDifferences(game, game.differences.map((_, i) => i).slice(0, -1));
    game.timeLeft = 63; // set before the last find so the time bonus matches
    findDifferences(game, [game.differences.length - 1]);
    game.screen = SCREEN.COMPLETE;
    game.message = 'Scene complete · time bonus +126';
    game.messageUntil = FROZEN_NOW + 60000;
  } else {
    // cover: harbour mid-hunt, three found, four still hiding.
    startLevel(game, 0, FROZEN_NOW - 5000);
    findDifferences(game, [0, 2, 5]);
    game.timeLeft = 132;
    game.reticle = { x: 392, y: 410, visible: true };
    game.message = 'the dock lantern turned rose · streak x3';
    game.messageUntil = FROZEN_NOW + 60000;
  }
  return game;
}
