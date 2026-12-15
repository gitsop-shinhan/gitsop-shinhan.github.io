const CURSOR_GAP = 20;
const EDGE = 8;
const VERTICAL_MARGIN = 40;
// Use one offset below the hotspot, even when hovering changes the cursor shape.
const CURSOR_HALF_HEIGHT = 9;

export function positionTooltip(
  x: number, y: number,
  width: number, height: number,
  viewportWidth: number, viewportHeight: number,
  cursor?: string,
) {
  const right = viewportWidth - width - EDGE;
  const bottom = viewportHeight - height;
  const clamp = (value: number, limit: number) => Math.max(EDGE, Math.min(value, limit));
  const sideTop = y - CURSOR_GAP;

  const roomOnRight = x + CURSOR_GAP <= right;
  if (roomOnRight && sideTop >= VERTICAL_MARGIN && sideTop <= bottom - VERTICAL_MARGIN) {
    return { left: x + CURSOR_GAP, top: sideTop };
  }

  // Keyboard focus has no cursor to clear.
  const below = y + CURSOR_GAP + (cursor ? CURSOR_HALF_HEIGHT : 0);
  const above = y - CURSOR_GAP - height - (cursor === 'text' ? CURSOR_HALF_HEIGHT : 0);
  const fitsBelow = below <= bottom - VERTICAL_MARGIN;
  const fitsAbove = above >= VERTICAL_MARGIN;
  if (roomOnRight && below > bottom - EDGE && above < EDGE) {
    return { left: x + CURSOR_GAP, top: clamp(sideTop, bottom - EDGE) };
  }
  const useBelow = fitsBelow || (!fitsAbove && y < viewportHeight / 2);
  return {
    left: clamp(x - width / 2, right),
    top: clamp(useBelow ? below : above, bottom - EDGE),
  };
}
