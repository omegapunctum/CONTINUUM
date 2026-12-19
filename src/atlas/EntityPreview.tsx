import { useLayoutEffect, useRef } from 'react';
import { useLanguage } from '../language';
import { entryDate, type Artwork, type Building, type TimelineEntry } from './records';
import { styleName, type Style } from './styleFocus';
import { placePreview } from './previewLayout';

export function EntityPreview({ object, entry, style, pinned, open, dismiss, hold, leave }: {
  object: Building | Artwork; entry: TimelineEntry; style: Style; pinned: boolean;
  open: () => void; dismiss: () => void; hold: () => void; leave: () => void;
}) {
  const { t, language } = useLanguage();
  const panel = useRef<HTMLDivElement>(null);
  const classification = styleName(style);
  useLayoutEffect(() => {
    const node = panel.current!;
    const host = '[data-subject="'+CSS.escape(object.id)+'"]';
    const anchor = document.querySelector<HTMLElement>(host+'[data-entry="'+CSS.escape(entry.id)+'"] .mark') ??
      document.querySelector<HTMLElement>(host+' .mark');
    function place() {
      const box = anchor?.getBoundingClientRect();
      const size = node.getBoundingClientRect();
      const bottom = document.querySelector('.navigation')?.getBoundingClientRect().bottom ?? innerHeight;
      const dock = innerWidth <= 600 && bottom + size.height + 12 <= innerHeight;
      const { left, top } = placePreview(dock ? undefined : box, size, innerWidth, innerHeight);
      node.style.left = left + 'px';
      node.style.top = top + 'px';
    }
    const observer = new ResizeObserver(place);
    observer.observe(node);
    place();
    window.addEventListener('resize',place);
    window.addEventListener('scroll',place,true);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize',place);
      window.removeEventListener('scroll',place,true);
    };
  });
  return <div ref={panel} className="entity-preview" role="group" id="selection"
      aria-label={t(object.label)} data-pinned={pinned}
      onPointerEnter={hold} onPointerLeave={leave} onFocus={hold} onBlur={leave}>
    <div className="preview-meta">{'medium' in object && <>{t(object.medium)} · </>}{t(classification)}</div>
    <h2>{t(object.label)}</h2>
    <div className="preview-date">{entryDate(entry,language)}</div>
    <div className="preview-role">{t(entry.label)}</div>
    <button className="card-opener" type="button" aria-haspopup="dialog" onClick={open}>
      {t('medium' in object ? 'О произведении' : 'О здании')} <span aria-hidden="true">↗︎</span>
    </button>
    <button type="button" className="dismiss-preview" onClick={dismiss} aria-label={t('Закрыть просмотр')}>×</button>
  </div>;
}
