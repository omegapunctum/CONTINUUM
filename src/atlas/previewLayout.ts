export type Rect = { left: number; top: number; width: number; height: number };

export function placePreview(anchor: Rect | undefined, panel: Rect, width: number, height: number) {
  const edge = 12, gap = 10;
  const x = anchor ? anchor.left + anchor.width / 2 : width / 2;
  const maxY = Math.max(edge, height - panel.height - edge);
  const left = Math.max(edge, Math.min(width - panel.width - edge, x - panel.width / 2));
  if (!anchor || anchor.top + anchor.height < 0 || anchor.top > height) return { left, top: maxY };
  const above = anchor.top - panel.height - gap;
  const below = anchor.top + anchor.height + gap;
  const top = above >= edge ? above : Math.min(maxY, below);
  return { left, top: Math.max(edge, top) };
}
