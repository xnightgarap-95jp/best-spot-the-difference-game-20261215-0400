// The differences themselves, one list per level. Each entry names the scene item
// it touches and how the right-hand picture changes it: a colour, a flip, a move,
// a removal, or an extra item that only the right picture has. The centre and
// radius are where a click counts as finding it. Changes are fair — a whole object
// changes — but the scenes are busy enough that none of them shouts.

function diff(id, x, y, r, label, change) {
  return { id, x, y, r, label, change };
}

export const DIFFERENCES = {
  harbour: [
    diff('sail-colour', 148, 372, 46, 'the red boat changed its sail',
      { target: 'boatRed', set: { c2: '#8fd0c8' } }),
    diff('window-dark', 144, 282, 34, 'a harbour window went dark',
      { target: 'win1a', set: { c: '#33264f' } }),
    diff('bird-gone', 248, 116, 34, 'one bird flew away',
      { remove: 'birdB' }),
    diff('flag-flipped', 508, 322, 38, 'the quay flag turned round',
      { target: 'flagQuay', set: { flip: -1 } }),
    diff('buoy-stripes', 512, 438, 38, 'the buoy swapped its stripes',
      { target: 'buoy', set: { c: '#f7ead2', c2: '#2e7d7b' } }),
    diff('lantern-rose', 452, 372, 38, 'the dock lantern turned rose',
      { target: 'lanternDock', set: { c: '#e88bb0' } }),
    diff('extra-fish', 330, 424, 38, 'a second fish jumped',
      { add: { id: 'fishExtra', kind: 'fish', x: 330, y: 424, s: 24, c: '#f2b880', flip: -1 } }),
  ],
  glasshouse: [
    diff('flower-colour', 92, 404, 36, 'the big flower changed colour',
      { target: 'flowerHero', set: { c: '#f2d06b' } }),
    diff('butterfly-wings', 238, 196, 38, 'a butterfly changed its wings',
      { target: 'butterflyA', set: { c: '#8fd8e8', c2: '#2e5a8c' } }),
    diff('jar-contents', 444, 154, 38, 'a jar holds something else now',
      { target: 'jarR00', set: { c2: '#a8d86d' } }),
    diff('hanging-longer', 504, 86, 44, 'a hanging plant grew',
      { target: 'hangC', set: { s: 84 } }),
    diff('droplet-gone', 300, 300, 36, 'the fountain lost a droplet',
      { remove: 'droplet' }),
    diff('can-colour', 150, 442, 42, 'the watering can was repainted',
      { target: 'wateringCan', set: { c: '#c96f4a' } }),
    diff('snail-shell', 446, 442, 40, 'the snail changed its shell',
      { target: 'snail', set: { c: '#7fd1c8', c2: '#2e7d7b' } }),
    diff('mushroom-spots', 246, 452, 38, 'a mushroom lost its spots',
      { target: 'mushroomA', set: { c2: '#d95f4b' } }),
    diff('pot-moved', 508, 368, 42, 'a pot shuffled sideways',
      { target: 'potHero', set: { x: 478 } }),
    diff('extra-butterfly', 140, 250, 38, 'another butterfly came in',
      { add: { id: 'butterflyExtra', kind: 'butterfly', x: 140, y: 250, s: 22, c: '#b48ce8', c2: '#4a2a63', flip: 1 } }),
  ],
  market: [
    diff('awning-stripe', 118, 292, 48, 'a stall awning changed stripe',
      { target: 'stallA', set: { c2: '#8fd0c8' } }),
    diff('sign-symbol', 306, 232, 40, 'the middle sign changed its mark',
      { target: 'signB', set: { text: '●' } }),
    diff('balloon-gone', 466, 282, 40, 'a balloon drifted off',
      { remove: 'balloonB' }),
    diff('fruit-colour', 248, 434, 44, 'a crate of fruit ripened',
      { target: 'fruitB', set: { c: '#e4572e' } }),
    diff('lantern-colour', 400, 186, 38, 'a market lantern changed colour',
      { target: 'lanternM3', set: { c: '#7fd1c8' } }),
    diff('umbrella-flip', 196, 392, 44, 'the umbrella tilted the other way',
      { target: 'umbrella', set: { flip: -1 } }),
    diff('cat-scarf', 196, 446, 40, 'the market cat changed its scarf',
      { target: 'catMarket', set: { c2: '#e4572e' } }),
    diff('jar-colour', 462, 356, 38, 'a jar on the silk stall changed',
      { target: 'jarM2', set: { c2: '#b48ce8' } }),
    diff('kite-colour', 150, 150, 42, 'the kite changed colour',
      { target: 'kite', set: { c: '#7fd1c8' } }),
    diff('wheel-moved', 306, 440, 42, 'the cart wheel rolled a little',
      { target: 'cartWheel', set: { x: 338 } }),
    diff('extra-lantern', 82, 170, 38, 'one more lantern was hung',
      { add: { id: 'lanternExtra', kind: 'lantern', x: 82, y: 170, s: 30, c: '#f2d06b', flip: 1 } }),
    diff('bird-gone-market', 516, 120, 36, 'the rooftop bird left',
      { remove: 'birdMarket' }),
  ],
};

// Build one panel's item list. The left panel is the scene as written; the right
// panel applies every difference. Items are cloned so the two never share state.
export function buildPanelItems(level, side) {
  const items = level.buildItems().map((entry) => ({ ...entry }));
  if (side === 'left') return items;
  for (const difference of DIFFERENCES[level.id]) {
    const { change } = difference;
    if (change.remove) {
      const index = items.findIndex((entry) => entry.id === change.remove);
      if (index >= 0) items.splice(index, 1);
    } else if (change.add) {
      items.push({ ...change.add });
    } else if (change.target) {
      const target = items.find((entry) => entry.id === change.target);
      if (target) Object.assign(target, change.set);
    }
  }
  return items;
}
