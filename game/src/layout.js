// Where everything sits on the 1280 x 720 stage. The two pictures are as large
// as the stage allows so the hunt stays readable when a screenshot is shrunk.

export const STAGE = { width: 1280, height: 720 };
export const LEFT_PANEL = { x: 20, y: 112 };
export const RIGHT_PANEL = { x: 660, y: 112 };
export const PANEL_GAP_CENTRE = 640;

// Convert a stage point to panel coordinates, or null when it lands outside
// both pictures (the HUD, the gap, the footer).
export function panelPointAt(stageX, stageY) {
  for (const [side, origin] of [['left', LEFT_PANEL], ['right', RIGHT_PANEL]]) {
    const x = stageX - origin.x;
    const y = stageY - origin.y;
    if (x >= 0 && x <= 600 && y >= 0 && y <= 492) return { side, x, y };
  }
  return null;
}
