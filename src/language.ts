import { createContext, useContext } from 'react';

import type { Language } from './domain/time';
export type { Language } from './domain/time';
export const LanguageContext = createContext<Language>('en');

const messages: Record<string, [string, string]> = {
  'Обозначения': ['Timeline key', 'Leyenda'],
  'Примерная дата события': ['Approximate event date', 'Fecha aproximada del acontecimiento'],
  'Примерное начало': ['Approximate start', 'Inicio aproximado'],
  'Примерное окончание': ['Approximate end', 'Final aproximado'],
  'Источники по-разному датируют начало': ['Sources differ on the start year', 'Las fuentes discrepan sobre el año de inicio'],
  'Пропуск между записями': ['Gap between records', 'Intervalo entre registros'],
  'Привязка произведения к году': ['Artwork aligned with its year', 'Año de la obra en el eje'],
  'Выбрано на шкале': ['Selected on the timeline', 'Selección en la cronología'],
  'Язык': ['Language', 'Idioma'],
  'На главную': ['Home', 'Inicio'],
  'Страница не найдена': ['Page not found', 'Página no encontrada'],
  'Исследуйте мир на общей шкале времени.': ['Explore the world on a single timeline.', 'Explora el mundo en una misma línea del tiempo.'],
  'Войти в атлас': ['Enter the atlas', 'Entrar en el atlas'],
  'Архитектура и искусство': ['Architecture and art', 'Arquitectura y arte'],
  'Архитектура': ['Architecture', 'Arquitectura'],
  'Искусство': ['Art', 'Arte'],
  'Храмы': ['Places of worship', 'Templos'],
  'Готика': ['Gothic', 'Gótico'],
  'Хронология': ['Timeline', 'Cronología'],
  'Годы': ['Years', 'Años'],
  'Навигация по времени': ['Timeline navigation', 'Navegación temporal'],
  'К более ранним годам': ['Earlier years', 'Años anteriores'],
  'К более поздним годам': ['Later years', 'Años posteriores'],
  'Приблизить шкалу': ['Zoom in', 'Acercar'],
  'Отдалить шкалу': ['Zoom out', 'Alejar'],
  'Событие': ['Event', 'Acontecimiento'],
  'Возможное время события': ['Possible date range', 'Posible intervalo de fechas'],
  'Варианты датировки события': ['Alternative dates', 'Fechas alternativas'],
  'Период работ': ['Period of work', 'Período de trabajo'],
  'Свидетельство использования': ['Evidence of use', 'Testimonio de uso'],
  'О здании': ['Building details', 'Ver edificio'],
  'О произведении': ['Artwork details', 'Ver obra'],
  'Закрыть карточку': ['Close card', 'Cerrar ficha'],
  'Хронология здания': ['Building timeline', 'Cronología del edificio'],
  'Хронология произведения': ['Artwork timeline', 'Cronología de la obra'],
  'Промежуток между показанными записями': ['Gap between the records shown', 'Intervalo entre los registros mostrados'],
  'Источники расходятся в годе начала работ.': ['Sources disagree on the start year.', 'Las fuentes discrepan sobre el año de inicio.'],
  'Источник': ['Source', 'Fuente'],
  'К собору': ['Cathedral', 'Catedral'],
  'К витражу': ['Stained glass', 'Vidriera'],
  'Юбилейное издание, с. 10': ['Anniversary publication, p. 10', 'Publicación conmemorativa, p. 10'],
  'Хронология собора': ['Cathedral chronology', 'Cronología de la catedral'],
  'Шартрский собор': ['Chartres Cathedral', 'Catedral de Chartres'],
  'Перестройка основного готического корпуса': ['Rebuilding the main Gothic structure', 'Reconstrucción del cuerpo gótico principal'],
  'Пожар в романском соборе': ['Fire in the Romanesque cathedral', 'Incendio de la catedral románica'],
  'К этому году хор уже использовали': ['The choir was in use by this year', 'El coro ya se usaba en esta fecha'],
  'Строительство трёх фронтонов': ['Construction of three gables', 'Construcción de tres frontones'],
  'Освящение собора': ['Consecration of the cathedral', 'Consagración de la catedral'],
  'Строительство северного шпиля': ['Construction of the north spire', 'Construcción de la aguja norte'],
  'Амьенский собор': ['Amiens Cathedral', 'Catedral de Amiens'],
  'Строительство основного корпуса': ['Construction of the main structure', 'Construcción del cuerpo principal'],
  'Установка стропильной конструкции': ['Installation of the roof frame', 'Montaje de la armadura de la cubierta'],
  'Западная роза Шартрского собора': ['West rose window of Chartres Cathedral', 'Rosetón occidental de la catedral de Chartres'],
  'Установка западной розы': ['Installation of the west rose window', 'Instalación del rosetón occidental'],
  'Витраж': ['Stained glass', 'Vidriera'],
  'Винчестерская Библия': ['Winchester Bible', 'Biblia de Winchester'],
  'Начало работы над рукописью': ['Work begins on the manuscript', 'Inicio del trabajo en el manuscrito'],
  'Иллюминированная рукопись': ['Illuminated manuscript', 'Manuscrito iluminado'],
  'Фрески капеллы Скровеньи': ['Scrovegni Chapel frescoes', 'Frescos de la capilla de los Scrovegni'],
  'Роспись капеллы': ['Painting the chapel', 'Decoración pictórica de la capilla'],
  'Фреска · Джотто': ['Fresco · Giotto', 'Fresco · Giotto'],
  'Демонстрационная шкала · вымышленные объекты и даты': ['Demo timeline · Fictional objects and dates', 'Demostración · Objetos y fechas ficticios'],
  'Ансамбль галереи': ['Gallery complex', 'Conjunto de la galería'],
  'Галерея': ['Gallery', 'Galería'],
  'Строительство галереи': ['Gallery construction', 'Construcción de la galería'],
  'Закладка арки': ['Arch foundation', 'Cimentación del arco'],
  'Установка портала': ['Portal installation', 'Instalación de la portada'],
  'Закладка шпиля': ['Work begins on the spire', 'Inicio de las obras de la aguja'],
  'Замена кровли': ['Roof replacement', 'Sustitución de la cubierta'],
};

export function useLanguage() {
  const language = useContext(LanguageContext);
  function t(text: string) {
    if (language === 'ru') return text;
    return messages[text]?.[language === 'en' ? 0 : 1] ?? text;
  }
  return { language, t };
}
