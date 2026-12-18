import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Atlas } from './atlas/Atlas';
import { LanguageContext, useLanguage, type Language } from './language';
import './style.css';

const home = import.meta.env.BASE_URL;
const path = window.location.pathname.slice(home.length).replace(/\/$/, '');
const isAtlas = path === 'atlas' || path === 'atlas/demo';
const key = 'continuum.language';
function initialLanguage(): Language {
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested === 'ru' || requested === 'es' || requested === 'en') return requested;
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'ru' || saved === 'es') return saved;
  } catch { /* Storage is optional. */ }
  return 'en';
}

function Reader({ change }: { change: (language: Language) => void }) {
  const { language, t } = useLanguage();
  const suffix = location.search.includes('lang=') ? '?lang=' + language : '';
  const title = isAtlas ? t(path === 'atlas/demo' ? 'Архитектура' : 'Архитектура и искусство') + ' · CONTINUUM' : 'CONTINUUM';
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = language;
  }, [title, language]);
  return <>
    <header className={isAtlas ? undefined : 'welcome-header'}>
      {isAtlas && <a className="brand" href={home + suffix} aria-label={'CONTINUUM · ' + t('На главную')}>CONTINUUM</a>}
      <select aria-label={t('Язык')} value={language} onChange={event => change(event.target.value as Language)}>
        <option value="en" lang="en">English</option>
        <option value="ru" lang="ru">Русский</option>
        <option value="es" lang="es">Español</option>
      </select>
    </header>
    {isAtlas ? <Atlas demo={path === 'atlas/demo'} /> : <main className="welcome">
      {path === '' ? <div>
        <svg className="time-field" viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 17 }, (_, i) => {
            const y = 48 + i * 9;
            const bend = 80 - i * 9;
            return <path key={i} d={`M -100 ${y} Q 70 ${y - bend} 240 ${y} T 580 ${y} T 920 ${y} T 1260 ${y} T 1600 ${y}`} />;
          })}
        </svg>
        <h1>CONTINUUM</h1>
        <p>{t('Исследуйте мир на общей шкале времени.')}</p>
        <a className="enter" href={home + 'atlas/' + suffix}>{t('Войти в атлас')}</a>
      </div> : <div><h1>{t('Страница не найдена')}</h1><a href={home + suffix}>{t('На главную')}</a></div>}
    </main>}
  </>;
}

function App() {
  const [language, setLanguage] = useState(initialLanguage);
  function change(next: Language) {
    const url = new URL(location.href);
    try {
      localStorage.setItem(key, next);
      url.searchParams.delete('lang');
    } catch {
      url.searchParams.set('lang', next);
    }
    history.replaceState(history.state, '', url);
    setLanguage(next);
  }
  return <LanguageContext.Provider value={language}><Reader change={change} /></LanguageContext.Provider>;
}

createRoot(document.getElementById('root')!).render(<App />);
