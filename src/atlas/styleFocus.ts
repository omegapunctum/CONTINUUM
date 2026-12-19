export const families = { romanesque:'Романика', gothic:'Готика', renaissance:'Возрождение' };
export const branches = { 'early-english': 'Ранняя готика в Англии', high: 'Высокая готика',
  perpendicular: 'Перпендикулярная готика', norman: 'Нормандская романика' };
export type Family = keyof typeof families;
export type Branch = keyof typeof branches;
export type Focus = Family | Branch | null;
export type Style = Focus;
export function isBranch(key: string): key is Branch { return Object.hasOwn(branches,key); }
export function parent(style: Family | Branch): Family {
  return isBranch(style) ? style === 'norman' ? 'romanesque' : 'gothic' : style;
}
export function styleName(style: Style) {
  return !style ? 'Стиль не указан' : isBranch(style) ? branches[style] : families[style];
}

export function parseFocus(value: string | null): Focus {
  return value && (isBranch(value) || Object.hasOwn(families,value)) ? value as Family | Branch : null;
}

export function emphasis(style: Style, focus: Focus) {
  if (!focus) return 'normal';
  if (!style) return 'unclassified';
  if (parent(style) !== parent(focus)) return isBranch(focus) ? 'dot' : 'muted';
  if (!isBranch(focus) || style === focus) return 'normal';
  return isBranch(style) ? 'muted' : 'unclassified';
}
