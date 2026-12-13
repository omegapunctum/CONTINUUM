import { useLanguage } from '../language';
import { parseYear } from './yearReading';

export function YearPicker({ year, stops, onChange }: {
  year: number; stops: number[]; onChange: (year: number) => void;
}) {
  const { t } = useLanguage();
  const previous = stops.filter(stop => stop < year).at(-1);
  const next = stops.find(stop => stop > year);
  return <div className="year-picker" role="group" aria-label={t('Год на шкале объекта')}>
    <button type="button" disabled={previous === undefined} aria-label={t('Предыдущая отметка')}
      onClick={() => previous !== undefined && onChange(previous)}>‹</button>
    <input key={year} type="text" inputMode="numeric" aria-label={t('Выбрать год')}
      defaultValue={year} autoComplete="off" maxLength={4}
      onFocus={event => event.currentTarget.select()}
      onBlur={event => {
        const value = parseYear(event.currentTarget.value, stops);
        event.currentTarget.value = String(value ?? year);
        if (value !== undefined && value !== year) onChange(value);
      }}
      onKeyDown={event => {
        if (event.key === 'Enter') event.currentTarget.blur();
        if (event.key === 'Escape') {
          event.preventDefault();
          event.currentTarget.value = String(year);
          event.currentTarget.blur();
        }
      }} />
    <button type="button" disabled={next === undefined} aria-label={t('Следующая отметка')}
      onClick={() => next !== undefined && onChange(next)}>›</button>
  </div>;
}
