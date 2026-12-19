import type { Language } from '../domain/time.ts';

// Keep full names in the accessible label, preview and card. Short labels are
// only used at the most detailed level, alongside the unabridged date.
const short = new Map<string, [string,string,string]>([
  ['Шартрский собор',['Шартр','Chartres','Chartres']],
  ['Капелла Королевского колледжа в Кембридже',['Кембридж','King’s Chapel','Capilla del King’s']],
  ['Собор в Сантьяго-де-Компостела',['Сантьяго','Santiago','Santiago']],
  ['Кентерберийский собор',['Кентербери','Canterbury','Canterbury']],
  ['Базилика Сен-Дени',['Сен-Дени','Saint-Denis','Saint-Denis']],
  ['Купол Брунеллески',['Купол во Флоренции','Florence dome','Cúpula de Florencia']],
  ['Западная роза Шартрского собора',['Западная роза Шартра','Chartres west rose','Rosetón de Chartres']],
  ['Фрески капеллы Скровеньи',['Капелла Скровеньи','Scrovegni Chapel','Capilla Scrovegni']],
  ['Пожар в романском соборе',['Пожар','Fire','Incendio']],
  ['К этому году хор уже использовали',['Хор уже в использовании','Choir already in use','Coro ya en uso']],
  ['Перестройка основного готического корпуса',['Перестройка корпуса','Gothic rebuilding','Reconstrucción gótica']],
  ['Строительство трёх фронтонов',['Три фронтона','Three gables','Tres frontones']],
  ['Строительство северного шпиля',['Северный шпиль','North spire','Aguja norte']],
  ['Строительство основного корпуса',['Основной корпус','Main structure','Cuerpo principal']],
  ['Установка стропильной конструкции',['Монтаж стропил','Roof frame','Armadura del techo']],
  ['От начала строительства до освящения',['От начала до освящения','Start to consecration','Inicio a consagración']],
  ['Завершение базилики по проекту мастера Матео',['Проект мастера Матео','Master Mateo’s project','Proyecto de Mateo']],
  ['Установка перемычек Портика Славы',['Перемычки портика','Portico lintels','Dinteles del pórtico']],
  ['Освящение романской базилики',['Освящение','Consecration','Consagración']],
  ['Строительство нормандского корпуса',['Нормандский корпус','Norman structure','Cuerpo normando']],
  ['Пристройка капеллы Девяти алтарей',['Девять алтарей','Nine Altars','Nueve Altares']],
  ['Надстройка верхнего яруса башни',['Верх башни','Upper tower','Parte alta de la torre']],
  ['Перестройка западного фасада',['Западный фасад','West façade','Fachada oeste']],
  ['Строительство хора и обхода',['Хор и обход','Choir and ambulatory','Coro y girola']],
  ['Освящение восточной части',['Освящение хора','Choir consecration','Consagración del coro']],
  ['Перестройка нефа, трансепта и верхней части хора с перерывами',['Поэтапная перестройка','Phased rebuilding','Reconstrucción por fases']],
  ['Освящение базилики после перестройки',['Освящение','Consecration','Consagración']],
  ['Возведение купола во Флоренции',['Строительство','Construction','Construcción']],
  ['Завершение фонаря купола',['Завершение фонаря','Lantern completed','Linterna terminada']],
  ['Установка позолоченного шара Верроккьо',['Шар Верроккьо','Verrocchio’s sphere','Esfera de Verrocchio']],
  ['Падение шара после удара молнии',['Падение шара','Fall of the sphere','Caída de la esfera']],
  ['Установка воссозданного шара',['Замена шара','Sphere replaced','Esfera repuesta']],
  ['Средневековый этап строительства',['Средневековый этап','Medieval campaign','Etapa medieval']],
  ['Перерыв в достройке собора',['Перерыв в работах','Work suspended','Obras suspendidas']],
  ['Основная кладка восточной части',['Восточная часть','East end','Cabecera']],
  ['Начало работ над башней Белл-Гарри',['Башня · начало работ','Bell Harry · start','Bell Harry · inicio']],
  ['Строительство башни Белл-Гарри',['Башня Белл-Гарри','Bell Harry Tower','Torre Bell Harry']],
  ['Работы шли медленно',['Замедление работ','Work slowed','Obras ralentizadas']],
  ['Возобновление работ и завершение основного корпуса',['Завершение корпуса','Finishing the building','Fin del cuerpo principal']],
  ['Корпус уже был под крышей',['Крыша уже на месте','Already roofed','Ya bajo cubierta']],
  ['Установка западной розы',['Установка витража','Window installed','Instalación del vitral']],
  ['Начало работы над рукописью',['Начало работы','Work begins','Inicio de los trabajos']],
]);

export function caption(label: string, language: Language, translate: (label:string)=>string) {
  return short.get(label)?.[{ru:0,en:1,es:2}[language]] ?? translate(label);
}
