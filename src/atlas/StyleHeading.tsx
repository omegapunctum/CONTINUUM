import { useLanguage } from '../language';
import { branches, families, parent, parseFocus, type Branch, type Family, type Focus } from './styleFocus';

const order = Object.keys(families) as Family[];
const options = Object.keys(branches) as Branch[];

export function StyleHeading({ focus, onChange, position }: {
  focus: Focus; onChange: (focus: Focus) => void; position: number;
}) {
  const { t } = useLanguage();
  const family = focus ? parent(focus) : order[Math.round(position)];
  const children = options.filter(key => parent(key) === family);
  const caption = family === 'gothic' ? 'Подстили готики' : 'Подстили романики';
  return <div className="style-context">
    <h1 className="style-heading">
      {order.map((key,i) => {
        const d = i - position;
        const selected = !!focus && family === key;
        return <button key={key} type="button" className="family" data-family={key}
          style={{left:(50+34*d)+'%', opacity:Math.max(0, Math.min(1, 1-.64*Math.abs(d))),
            transform:'translateX(-50%) scale('+(1-.25*Math.min(1,Math.abs(d)))+')'}}
          aria-pressed={selected} tabIndex={Math.abs(d)>1.16?-1:0}
          onClick={() => onChange(selected ? null : key)}>{t(families[key])}</button>;
      })}
    </h1>
    <div className="style-branches" role="group" aria-label={t('Стили')}>
      {children.map(branch =>
        <button key={branch} type="button" aria-pressed={focus === branch}
          onClick={() => onChange(focus === branch ? family : branch)}>
          {t(branches[branch])}
        </button>)}
      {!!children.length && <select aria-label={t(caption)} value={focus ?? ''} onChange={e => onChange(parseFocus(e.target.value))}>
        <option value="">{t(caption)}</option>
        <option value={family}>{t('Все подстили')}</option>
        {children.map(branch => <option key={branch} value={branch}>{t(branches[branch])}</option>)}
      </select>}
      {focus && <button className="reset-style" type="button" onClick={()=>onChange(null)}
        aria-label={t('Снять выделение')+' · '+t(families[family])}>{t(families[family])} ×</button>}
    </div>
  </div>;
}
