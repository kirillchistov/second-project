import type { Catalog } from '../../src/catalog.ts';

/** Маркетинговый каталог. Вопросы ещё не набраны: путь можно выбрать, банк пустой. */
export const MARKETING_CATALOG: Catalog = {
  id: 'marketing',
  lessonPrefix: 'marketing',
  levels: [
    {
      id: 'practice',
      title: 'Практика',
      description: 'Путь маркетинга на том же движке. Вопросы появятся отдельным набором.',
    },
  ],
  topics: [
    { id: 'message', title: 'Сообщение', description: 'Кому говорим и какое действие просим' },
  ],
  units: [
    {
      id: 'message',
      title: 'Сообщение',
      goal: 'Вопросы этого пути ещё собираются.',
      topics: ['message'],
    },
  ],
};
