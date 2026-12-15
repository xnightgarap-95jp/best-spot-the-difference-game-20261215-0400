// The three hand-placed scenes. Every visible object is an item with a stable id,
// a kind the renderer knows, a position in panel coordinates (600 x 492) and its
// colours. differences.js then changes a handful of ids on the right-hand panel,
// so the two pictures are built from one list and can never drift apart by accident.

export const PANEL = { width: 600, height: 492 };

function item(id, kind, x, y, s, c, extra = {}) {
  return { id, kind, x, y, s, c, flip: 1, ...extra };
}

// Deterministic scatter: a tiny LCG so stars, waves and flowers land in the same
// place on every load and in every screenshot.
function scatter(seed, count, x0, x1, y0, y1) {
  let state = seed >>> 0;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({ x: x0 + next() * (x1 - x0), y: y0 + next() * (y1 - y0), r: next() });
  }
  return points;
}

function buildHarbourItems() {
  const items = [];
  scatter(1207, 46, 14, 586, 12, 150).forEach((p, i) => {
    items.push(item(`star${i}`, 'star', p.x, p.y, 3 + p.r * 4, '#ffe9b8'));
  });
  items.push(item('moon', 'moon', 528, 62, 30, '#ffe6a3'));
  items.push(item('cloudA', 'cloud', 110, 58, 46, '#4a3f78'));
  items.push(item('cloudB', 'cloud', 330, 42, 38, '#554a86'));
  items.push(item('cloudC', 'cloud', 452, 96, 30, '#433a70'));
  items.push(item('birdA', 'bird', 196, 92, 15, '#241d45'));
  items.push(item('birdB', 'bird', 248, 116, 12, '#241d45'));
  items.push(item('birdC', 'bird', 150, 128, 11, '#2e2560'));
  items.push(item('lighthouse', 'lighthouse', 548, 252, 118, '#e8e3d5', { c2: '#d95f4b' }));
  // A row of harbour houses with lit windows along the quay.
  const houseColours = ['#7a4a63', '#5d5a8c', '#8c5a44', '#4f6d7a', '#75507e'];
  houseColours.forEach((colour, i) => {
    const x = 58 + i * 86;
    items.push(item(`house${i}`, 'house', x, 292, 74, colour, { c2: '#33264f' }));
    items.push(item(`win${i}a`, 'window', x - 18, 282, 13, '#ffd98a'));
    items.push(item(`win${i}b`, 'window', x + 16, 282, 13, i % 2 ? '#cfe8ff' : '#ffd98a'));
    items.push(item(`win${i}c`, 'window', x - 2, 312, 13, '#ffd98a'));
  });
  items.push(item('lightsTop', 'stringLights', 300, 148, 560, '#ffb45e'));
  items.push(item('boatRed', 'boat', 148, 392, 92, '#b84a3c', { c2: '#f4e3c1' }));
  items.push(item('boatTeal', 'boat', 392, 410, 78, '#2e7d7b', { c2: '#f7ead2' }));
  items.push(item('boatSmall', 'boat', 286, 356, 52, '#c9862f', { c2: '#f4e3c1' }));
  items.push(item('flagQuay', 'flag', 508, 322, 30, '#2e9e8f'));
  scatter(733, 26, 20, 580, 352, 472).forEach((p, i) => {
    items.push(item(`wave${i}`, 'wave', p.x, p.y, 16 + p.r * 14, '#7fd1c8'));
  });
  items.push(item('buoy', 'buoy', 512, 438, 30, '#e4572e', { c2: '#f7ead2' }));
  items.push(item('crateA', 'crate', 62, 448, 46, '#9a6b42'));
  items.push(item('crateB', 'crate', 108, 456, 38, '#b07d4c'));
  items.push(item('barrelA', 'barrel', 540, 452, 42, '#7c5233', { c2: '#5d3d24' }));
  items.push(item('lanternDock', 'lantern', 452, 372, 34, '#ffb45e'));
  items.push(item('lanternPost', 'lantern', 36, 356, 30, '#ffcf87'));
  items.push(item('catDock', 'cat', 214, 458, 40, '#3a3358', { c2: '#e4572e' }));
  items.push(item('fishA', 'fish', 330, 462, 26, '#8fd8e8'));
  items.push(item('fishB', 'fish', 84, 404, 20, '#f2b880'));
  return items;
}

function buildGlasshouseItems() {
  const items = [];
  scatter(4211, 30, 20, 580, 16, 120).forEach((p, i) => {
    items.push(item(`leafTop${i}`, 'leaf', p.x, p.y, 12 + p.r * 10, i % 3 ? '#3f7d4e' : '#57a05e'));
  });
  items.push(item('hangA', 'hangingPlant', 96, 86, 64, '#4c8a52', { c2: '#b07d4c' }));
  items.push(item('hangB', 'hangingPlant', 300, 70, 56, '#3f7d4e', { c2: '#9a6b42' }));
  items.push(item('hangC', 'hangingPlant', 504, 86, 64, '#57a05e', { c2: '#b07d4c' }));
  items.push(item('lanternGlassA', 'lantern', 196, 96, 30, '#ffd98a'));
  items.push(item('lanternGlassB', 'lantern', 404, 96, 30, '#ffd98a'));
  // Shelves of pots and jars on both walls.
  const potColours = ['#c96f4a', '#a8573f', '#d98a5e', '#8c5a44'];
  [150, 238, 326].forEach((y, row) => {
    items.push(item(`shelfL${row}`, 'shelf', 104, y + 34, 176, '#6d4c33'));
    items.push(item(`shelfR${row}`, 'shelf', 496, y + 34, 176, '#6d4c33'));
    for (let i = 0; i < 3; i += 1) {
      items.push(item(`potL${row}${i}`, 'potPlant', 52 + i * 54, y, 40, potColours[(row + i) % 4],
        { c2: i % 2 ? '#57a05e' : '#3f7d4e' }));
      items.push(item(`jarR${row}${i}`, 'jar', 444 + i * 54, y + 4, 34, '#cfe8d8',
        { c2: ['#e4572e', '#f2b880', '#7fd1c8'][(row + i) % 3] }));
    }
  });
  items.push(item('bigPlantL', 'bigPlant', 216, 330, 120, '#2f6b3e', { c2: '#57a05e' }));
  items.push(item('bigPlantR', 'bigPlant', 388, 330, 120, '#35754a', { c2: '#6db56d' }));
  items.push(item('fountain', 'fountain', 300, 392, 120, '#9fc6c0', { c2: '#7fd1e8' }));
  items.push(item('droplet', 'droplet', 300, 300, 16, '#a8e2f2'));
  items.push(item('butterflyA', 'butterfly', 238, 196, 26, '#e88bb0', { c2: '#7a4a8c' }));
  items.push(item('butterflyB', 'butterfly', 368, 168, 22, '#f2b880', { c2: '#b84a3c' }));
  items.push(item('butterflyC', 'butterfly', 322, 240, 19, '#8fd8e8', { c2: '#2e5a8c' }));
  items.push(item('wateringCan', 'wateringCan', 150, 442, 52, '#2e7d7b'));
  items.push(item('snail', 'snail', 446, 442, 40, '#d98a5e', { c2: '#a8573f' }));
  items.push(item('mushroomA', 'mushroom', 246, 452, 34, '#d95f4b', { c2: '#f7ead2' }));
  items.push(item('mushroomB', 'mushroom', 362, 458, 27, '#e88b6d', { c2: '#f7ead2' }));
  items.push(item('catGlass', 'cat', 516, 428, 38, '#8c7a63', { c2: '#2e7d7b' }));
  items.push(item('signGlass', 'sign', 300, 140, 54, '#6d4c33', { text: 'FERN' }));
  const flowerColours = ['#e88bb0', '#f2d06b', '#e4572e', '#b48ce8', '#f7ead2'];
  scatter(991, 34, 24, 576, 430, 482).forEach((p, i) => {
    items.push(item(`flower${i}`, 'flower', p.x, p.y, 11 + p.r * 7, flowerColours[i % 5]));
  });
  items.push(item('flowerHero', 'flower', 92, 404, 20, '#e88bb0'));
  items.push(item('potHero', 'potPlant', 508, 368, 44, '#c96f4a', { c2: '#57a05e' }));
  return items;
}

function buildMarketItems() {
  const items = [];
  scatter(2027, 52, 14, 586, 10, 130).forEach((p, i) => {
    items.push(item(`mstar${i}`, 'star', p.x, p.y, 3 + p.r * 4, '#ffe9b8'));
  });
  items.push(item('mmoon', 'moon', 66, 58, 28, '#ffe6a3'));
  items.push(item('buntingTop', 'bunting', 300, 96, 560, '#e4572e'));
  items.push(item('lightsMarket', 'stringLights', 300, 140, 560, '#ffcf87'));
  items.push(item('stallA', 'stall', 118, 330, 190, '#b84a3c', { c2: '#f4e3c1' }));
  items.push(item('stallB', 'stall', 306, 338, 200, '#2e7d7b', { c2: '#f7ead2' }));
  items.push(item('stallC', 'stall', 492, 330, 190, '#7a4a8c', { c2: '#f4e3c1' }));
  items.push(item('signA', 'sign', 118, 226, 58, '#6d4c33', { text: 'TEA' }));
  items.push(item('signB', 'sign', 306, 232, 58, '#6d4c33', { text: '★' }));
  items.push(item('signC', 'sign', 492, 226, 58, '#6d4c33', { text: 'SILK' }));
  items.push(item('lanternM1', 'lantern', 44, 196, 36, '#e4572e'));
  items.push(item('lanternM2', 'lantern', 212, 186, 32, '#ffb45e'));
  items.push(item('lanternM3', 'lantern', 400, 186, 32, '#e88bb0'));
  items.push(item('lanternM4', 'lantern', 560, 196, 36, '#ffb45e'));
  items.push(item('fruitA', 'fruitCrate', 84, 430, 62, '#e4572e', { c2: '#9a6b42' }));
  items.push(item('fruitB', 'fruitCrate', 248, 434, 62, '#f2b880', { c2: '#9a6b42' }));
  items.push(item('fruitC', 'fruitCrate', 372, 434, 62, '#a8d86d', { c2: '#9a6b42' }));
  items.push(item('fruitD', 'fruitCrate', 520, 430, 62, '#b48ce8', { c2: '#9a6b42' }));
  items.push(item('jarM1', 'jar', 150, 356, 36, '#cfe8d8', { c2: '#e4572e' }));
  items.push(item('jarM2', 'jar', 462, 356, 36, '#cfe8d8', { c2: '#f2d06b' }));
  items.push(item('umbrella', 'umbrella', 196, 392, 74, '#e88bb0', { c2: '#f7ead2' }));
  items.push(item('balloonA', 'balloon', 428, 250, 40, '#e4572e'));
  items.push(item('balloonB', 'balloon', 466, 282, 34, '#7fd1c8'));
  items.push(item('kite', 'kite', 150, 150, 44, '#f2d06b', { c2: '#e4572e' }));
  items.push(item('cartWheel', 'wheel', 306, 440, 44, '#6d4c33'));
  items.push(item('catMarket', 'cat', 196, 446, 40, '#3a3358', { c2: '#f2d06b' }));
  items.push(item('barrelM', 'barrel', 44, 444, 42, '#7c5233', { c2: '#5d3d24' }));
  items.push(item('crateM', 'crate', 562, 448, 44, '#9a6b42'));
  items.push(item('birdMarket', 'bird', 516, 120, 14, '#241d45'));
  scatter(555, 18, 24, 576, 462, 486).forEach((p, i) => {
    items.push(item(`cobble${i}`, 'cobble', p.x, p.y, 18 + p.r * 16, '#4a4270'));
  });
  return items;
}

export const LEVELS = [
  {
    id: 'harbour', name: 'Harbour Dusk', place: 'Level 1 · the quay at dusk',
    seconds: 180, hints: 3, buildItems: buildHarbourItems,
    sky: ['#2b2350', '#6d4468', '#c96f5e'], ground: '#274b63',
  },
  {
    id: 'glasshouse', name: 'The Glasshouse', place: 'Level 2 · ferns, jars and one snail',
    seconds: 210, hints: 3, buildItems: buildGlasshouseItems,
    sky: ['#bfe3d0', '#8fc7a8', '#5d9e7a'], ground: '#4c7a52',
  },
  {
    id: 'market', name: 'Night Market', place: 'Level 3 · lanterns over the stalls',
    seconds: 240, hints: 2, buildItems: buildMarketItems,
    sky: ['#1d1840', '#3a2a63', '#6d4468'], ground: '#332a52',
  },
];
