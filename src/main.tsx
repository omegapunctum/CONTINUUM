import { createRoot } from 'react-dom/client';
import { Atlas } from './atlas/Atlas';
import './style.css';

function Welcome() {
  return <main className="welcome">
    <div><h1>CONTINUUM</h1>
      <p>Исследуйте мир на общей шкале времени.</p>
      <a className="enter" href={import.meta.env.BASE_URL + 'atlas/'}>Войти в атлас</a>
    </div>
  </main>;
}

const relativePath = window.location.pathname.slice(import.meta.env.BASE_URL.length);
const path = ('/' + relativePath).replace(/\/$/, '');
const root = document.getElementById('root')!;
const isAtlas = path === '/atlas' || path === '/atlas/demo';
if (isAtlas) document.title = path === '/atlas/demo' ? 'Демонстрация · CONTINUUM' : 'Архитектура и искусство · CONTINUUM';
createRoot(root).render(isAtlas ? <Atlas demo={path === '/atlas/demo'} /> : path === '' ? <Welcome /> :
  <main className="welcome"><div><h1>Страница не найдена</h1><a href={import.meta.env.BASE_URL}>На главную</a></div></main>);
