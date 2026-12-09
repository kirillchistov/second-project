import { lessonXp } from './progress.ts';
import type { AnswerMode, SessionState, SessionSummary } from './session.ts';
import { review, type Outcome, type StoredCard } from './srs.ts';

/**
 * Прогон урока или повторения — неизменяемое событие с id, которое генерирует устройство.
 * Это единица синхронизации: устройство досылает прогоны на сервер, повторная отправка того же id
 * ничего не меняет, а прогресс (карточки, backlog, XP по дням) восстанавливается сборкой истории прогонов.
 * Так у синхронизации нет конфликтов: два устройства просто добавляют события в общую историю.
 */
export interface RunResult {
  itemId: string;
  /** Результат первой попытки — именно он двигает карточку навыка */
  first: Outcome;
  attempts: number;
  mode?: AnswerMode;
  hints?: number;
  /** Части сборки. Пока они есть, карточки и backlog двигают они, а не задание целиком. */
  parts?: { itemId: string; outcome: Outcome }[];
}

export interface SkillUpdate {
  skill: string;
  outcome: Outcome;
  /** Элемент, который попадает в backlog или уходит из него */
  itemId: string;
}

/**
 * Какие навыки двигает результат. У сборки это части: промах по одной
 * не ставит в повтор весь ответ и не закрывает остальные части.
 */
export function resultUpdates(
  result: { itemId: string; first: Outcome; parts?: { itemId: string; outcome: Outcome }[] },
  skillOf: (itemId: string) => string | undefined,
): SkillUpdate[] {
  if (result.parts?.length) {
    return result.parts.flatMap((part) => {
      const skill = skillOf(part.itemId);
      return skill ? [{ skill, outcome: part.outcome, itemId: part.itemId }] : [];
    });
  }
  const skill = skillOf(result.itemId);
  return skill ? [{ skill, outcome: result.first, itemId: result.itemId }] : [];
}

export interface LessonRun {
  id: string;
  /** null — сессия повторения */
  lessonId: string | null;
  /** Локальный день пользователя `YYYY-MM-DD`: стрик и XP считаются по его часам */
  day: string;
  /** ISO-время завершения — порядок применения прогонов */
  completedAt: string;
  results: RunResult[];
  /** Каталог, которому принадлежит прогон. Нет поля — это React, так шлёт текущее приложение. */
  catalog?: string;
}

export function runFromSession(
  session: SessionState,
  opts: { id: string; lessonId: string | null; day: string; completedAt: string },
): LessonRun {
  return {
    ...opts,
    results: Object.entries(session.results).map(([itemId, r]) => ({
      itemId,
      first: r.first,
      attempts: r.attempts,
      ...(r.meta ? { mode: r.meta.mode, hints: r.meta.hints } : {}),
      ...(r.parts?.length ? { parts: r.parts } : {}),
    })),
  };
}

export function runSummary(run: LessonRun): SessionSummary {
  const firstTry = run.results.filter((r) => r.first !== 'again').length;
  const total = run.results.length;
  return {
    total,
    firstTry,
    accuracy: total ? firstTry / total : 0,
    perfect: total > 0 && firstTry === total,
    mistakes: run.results.filter((r) => r.first === 'again').map((r) => r.itemId),
  };
}

/** XP за прогон — по тем же правилам, что и на устройстве. Награды за квесты сюда не входят: они локальные. */
export function runXp(run: LessonRun): number {
  return lessonXp(runSummary(run));
}

export interface FoldedProgress {
  /** навык → карточка FSRS */
  cards: Record<string, StoredCard>;
  /** id элементов с ошибкой, в порядке появления */
  backlog: string[];
  /** id элемента в backlog → когда он туда попал (completedAt прогона) */
  backlogSince: Record<string, string>;
  /** день → XP за прогоны */
  activity: Record<string, number>;
  /** id урока → лучшая точность */
  lessonsDone: Record<string, number>;
}

/** Порядок применения: по времени завершения, при равенстве — по id, чтобы результат не зависел от порядка прихода. */
export function compareRuns(a: LessonRun, b: LessonRun): number {
  return a.completedAt.localeCompare(b.completedAt) || a.id.localeCompare(b.id);
}

/**
 * Прогресс из истории прогонов: каждый прогон применяется так же, как при сохранении урока на устройстве.
 * `skillOf` — навык элемента по его id; элементы, которых больше нет в контенте, пропускаются.
 */
export function foldRuns(runs: readonly LessonRun[], skillOf: (itemId: string) => string | undefined): FoldedProgress {
  const cards: Record<string, StoredCard> = {};
  const backlog = new Map<string, string>();
  const activity: Record<string, number> = {};
  const lessonsDone: Record<string, number> = {};

  for (const run of [...runs].sort(compareRuns)) {
    const at = new Date(run.completedAt);
    for (const r of run.results) {
      for (const update of resultUpdates(r, skillOf)) {
        cards[update.skill] = review(cards[update.skill], update.outcome, at);
        if (update.outcome === 'again') {
          if (!backlog.has(update.itemId)) backlog.set(update.itemId, run.completedAt);
        } else {
          backlog.delete(update.itemId);
        }
      }
    }
    activity[run.day] = (activity[run.day] ?? 0) + runXp(run);
    if (run.lessonId) lessonsDone[run.lessonId] = Math.max(lessonsDone[run.lessonId] ?? 0, runSummary(run).accuracy);
  }

  return { cards, backlog: [...backlog.keys()], backlogSince: Object.fromEntries(backlog), activity, lessonsDone };
}
