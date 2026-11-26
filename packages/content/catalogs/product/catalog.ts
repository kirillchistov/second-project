import type { Catalog } from '../../src/catalog.ts';

/** Продуктовый каталог. Это не грейды Junior/Middle/Senior и не банк React. */
export const PRODUCT_CATALOG: Catalog = {
  id: 'product',
  lessonPrefix: 'product',
  levels: [
    {
      id: 'practice',
      title: 'Практика',
      description: 'Рабочий путь продакта: проблема, исследования, метрики, решения, запуск, чтение цифр и шаблоны, которые копируют в документ. Без грейдов и без проверки свободного текста.',
    },
  ],
  topics: [
    { id: 'problem', title: 'Проблема', description: 'Кто страдает, в какой ситуации и почему это стоит решать' },
    { id: 'discovery', title: 'Discovery', description: 'Возможности из исследований, а не список фич' },
    { id: 'priority', title: 'Приоритет', description: 'Одно решение на страницу: что делаем и чего не делаем' },
    { id: 'experiment', title: 'Эксперимент', description: 'Гипотеза, метрика и правило решения до того, как смотреть результат' },
    { id: 'research', title: 'Исследования', description: 'Интервью, работа клиента и проверка прототипа' },
    { id: 'metrics', title: 'Метрики', description: 'Какое число отвечает на решение, а какое только украшает отчёт' },
    { id: 'roadmap', title: 'Дорожная карта', description: 'Ставки и объём, а не очередь обещаний' },
    { id: 'stakeholders', title: 'Стейкхолдеры', description: 'Как согласовать решение, не собрав всё в один список' },
    { id: 'launch', title: 'Запуск', description: 'Кому показываем, что смотрим и когда откатываем' },
    { id: 'market', title: 'Рынок и цена', description: 'Кому продаём, чем отличаемся и за что готовы платить' },
    { id: 'analytics', title: 'Продуктовая аналитика', description: 'Воронка, когорты и где среднее врёт' },
    { id: 'template', title: 'Шаблон', description: 'Документ, который можно скопировать и заполнить на одной странице' },
  ],
  units: [
    {
      id: 'discovery',
      title: 'Discovery',
      goal: 'Сформулировать проблему, выбрать возможность и проверить её экспериментом',
      topics: ['problem', 'discovery', 'priority', 'experiment'],
    },
    {
      id: 'research',
      title: 'Исследования',
      goal: 'Поговорить с теми, у кого болит, и не принять вежливый ответ за спрос',
      topics: ['research'],
    },
    {
      id: 'metrics',
      title: 'Метрики',
      goal: 'Назвать число, по которому видно решение, и число, которое нельзя ухудшить',
      topics: ['metrics'],
    },
    {
      id: 'delivery',
      title: 'Поставка',
      goal: 'Держать объём и договорённости так, чтобы дорожная карта не стала очередью хотелок',
      topics: ['roadmap', 'stakeholders'],
    },
    {
      id: 'growth',
      title: 'Запуск и рынок',
      goal: 'Выпустить изменение на своих людей и понять, кому продукт не продаём',
      topics: ['launch', 'market'],
    },
    {
      id: 'analytics',
      title: 'Чтение цифр',
      goal: 'Прочитать воронку, когорту и среднее, не объявив связь причиной',
      topics: ['analytics'],
    },
    {
      id: 'templates',
      title: 'Шаблоны',
      goal: 'Заполнить документ, который команда может сверить, а не пересказывать созвон',
      topics: ['template'],
    },
  ],
};
