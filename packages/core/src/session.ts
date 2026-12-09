import type { LessonItem } from './path.ts';
import type { Outcome } from './srs.ts';

/** Как ответили на карточку вопроса: голосом с проверкой ИИ, про себя с самооценкой или выбором варианта. */
export type AnswerMode = 'voice' | 'explain' | 'quiz';

export interface AnswerMeta {
  mode: AnswerMode;
  /** Сколько наводящих подсказок понадобилось */
  hints: number;
}

/** Исход одной части сборки. id — элемент повторения, не сама сборка. */
export interface PartResult {
  itemId: string;
  outcome: Outcome;
}

/**
 * Ход урока как чистый редьюсер: UI только отправляет события и рисует состояние.
 * Ошибка не «отнимает жизнь», а возвращает задание в конец урока — урок не закончится, пока всё не решено.
 */
export interface ItemResult {
  /** Результат первой попытки — именно он идёт в интервальное повторение */
  first: Outcome;
  attempts: number;
  solved: boolean;
  /** Способ и подсказки первой попытки — для метрики «без подсказок» */
  meta?: AnswerMeta;
  /**
   * Части сборки с первой попытки. Пока они есть, в повторение уходят они,
   * а не задание целиком, и в этом же уроке сборка второй раз не показывается.
   */
  parts?: PartResult[];
}

export interface SessionState {
  queue: LessonItem[];
  position: number;
  phase: 'answering' | 'feedback' | 'done';
  /** Результат последнего ответа — для экрана разбора */
  last?: { correct: boolean; outcome: Outcome };
  results: Record<string, ItemResult>;
  /** Сколько раз подряд ответ был верным — для реакций маскота */
  combo: number;
}

export type SessionAction =
  /** Ответ на упражнение или самооценка карточки */
  | { type: 'answer'; outcome: Outcome; meta?: AnswerMeta; parts?: PartResult[] }
  | { type: 'continue' };

export function startSession(items: LessonItem[]): SessionState {
  return { queue: items, position: 0, phase: items.length ? 'answering' : 'done', results: {}, combo: 0 };
}

export function currentItem(state: SessionState): LessonItem | undefined {
  return state.queue[state.position];
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'answer': {
      const item = currentItem(state);
      if (!item || state.phase !== 'answering') return state;
      const correct = action.outcome !== 'again';
      // Сборка закрывает урок с первой попытки: промахнутые части уйдут в повторение, а не в конец очереди
      const hold = (action.parts?.length ?? 0) > 0;
      const prev = state.results[item.id];
      const result: ItemResult = prev
        ? { ...prev, attempts: prev.attempts + 1, solved: correct || hold }
        : {
            first: action.outcome,
            attempts: 1,
            solved: correct || hold,
            meta: action.meta,
            ...(action.parts?.length ? { parts: action.parts } : {}),
          };
      return {
        ...state,
        phase: 'feedback',
        last: { correct, outcome: action.outcome },
        results: { ...state.results, [item.id]: result },
        // Ошибку повторяем в конце урока. Сборку — нет: соседние слоты подсказали бы потерянную часть
        queue: correct || hold ? state.queue : [...state.queue, item],
        combo: correct ? state.combo + 1 : 0,
      };
    }
    case 'continue': {
      if (state.phase !== 'feedback') return state;
      const position = state.position + 1;
      return {
        ...state,
        position,
        phase: position >= state.queue.length ? 'done' : 'answering',
        last: undefined,
      };
    }
  }
}

/** Доля урока, пройденная к текущему моменту, 0..1 — для полоски прогресса. */
export function sessionProgress(state: SessionState): number {
  const total = new Set(state.queue.map((i) => i.id)).size;
  if (total === 0) return 1;
  const solved = Object.values(state.results).filter((r) => r.solved).length;
  return solved / total;
}

export interface SessionSummary {
  total: number;
  /** Решено с первой попытки */
  firstTry: number;
  accuracy: number;
  perfect: boolean;
  /** id элементов с ошибкой на первой попытке — кандидаты в Bug Backlog */
  mistakes: string[];
}

export function summarize(state: SessionState): SessionSummary {
  const entries = Object.entries(state.results);
  const firstTry = entries.filter(([, r]) => r.first !== 'again').length;
  const total = entries.length;
  return {
    total,
    firstTry,
    accuracy: total ? firstTry / total : 0,
    perfect: total > 0 && firstTry === total,
    mistakes: entries.filter(([, r]) => r.first === 'again').map(([id]) => id),
  };
}
