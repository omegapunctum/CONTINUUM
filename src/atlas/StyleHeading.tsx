import { useLanguage } from '../language';
import { branches, parseFocus, type Branch, type Focus } from './styleFocus';

const options = Object.keys(branches) as Branch[];

export function StyleHeading({ focus, onChange }: { focus: Focus; onChange: (focus: Focus) => void }) {
  const { t } = useLanguage();
  return <div className="style-context">
    <h1 className="style-heading">
      <button type="button" aria-pressed={!!focus}
        onClick={() => onChange(focus ? null : 'gothic')}>{t('Готика')}</button>
    </h1>
    <div className="style-branches" role="group" aria-label={t('Подстили готики')}>
      {options.map(branch =>
        <button key={branch} type="button" aria-pressed={focus === branch}
          onClick={() => onChange(focus === branch ? 'gothic' : branch)}>
          {t(branches[branch])}
        </button>)}
      <select aria-label={t('Подстили готики')} value={focus ?? ''} onChange={e => onChange(parseFocus(e.target.value))}>
        <option value="">{t('Подстили готики')}</option>
        <option value="gothic">{t('Все подстили')}</option>
        {options.map(branch => <option key={branch} value={branch}>{t(branches[branch])}</option>)}
      </select>
    </div>
  </div>;
}
