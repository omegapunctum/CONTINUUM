// These are readings of the overview campaigns. Never derive them from a date,
// inherit them on individual artworks, or apply them to every phase of a building.
export const branches = { 'early-english': 'Ранняя готика в Англии', high: 'Высокая готика', perpendicular: 'Перпендикулярная готика' };
export type Branch = keyof typeof branches;
export type Focus = Branch | 'gothic' | null;
export type Style = Focus | 'romanesque';

export function parseFocus(value: string | null): Focus {
  return value === 'early-english' || value === 'high' || value === 'perpendicular' || value === 'gothic' ? value : null;
}

export function emphasis(style: Style, focus: Focus) {
  if (!focus) return 'normal';
  if (!style) return 'unclassified';
  if (style === 'romanesque') return focus === 'gothic' ? 'muted' : 'dot';
  if (focus === 'gothic' || style === focus) return 'normal';
  return style === 'gothic' ? 'unclassified' : 'muted';
}
