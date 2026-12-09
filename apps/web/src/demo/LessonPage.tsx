import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  correctAnswerText,
  currentItem,
  currentStreak,
  lessonItems,
  lessonXp,
  localDay,
  reviewItems,
  sessionProgress,
  sessionReducer,
  startSession,
  summarize,
  type LessonItem,
} from '@rr/core';
import { SITE_NAME } from '../catalog/site';
import { burst, celebrate } from '../lib/confetti';
import { feedbackLine } from './copy';
import { CONTENT, ITEMS, lessonById } from './content';
import { useLearnPaths } from './learnPaths';
import { LessonItemView } from './exercises/LessonItemView';
import { useNow } from './now';
import { getProgress, progressPersistFailed, saveLesson } from './progress';
import { syncProgress } from '../lib/syncProgress';
import { useDemoProgress } from './useProgress';

export function LessonPage({ review = false }: { review?: boolean }) {
  const paths = useLearnPaths();
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const now = useNow();
  const progress = useDemoProgress();
  const lesson = review ? undefined : lessonById.get(id);
  const [items] = useState<LessonItem[]>(() => {
    if (review) {
      const stored = getProgress();
      return reviewItems({
        content: CONTENT,
        cards: new Map(Object.entries(stored.cards)),
        backlog: stored.backlog,
        now,
      });
    }
    return lesson ? lessonItems(lesson) : [];
  });
  const [state, dispatch] = useReducer(sessionReducer, items, startSession);
  const savedRef = useRef(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const brand = paths.skipLanding ? SITE_NAME : 'React Refresher, демо';
  const title = !lesson && !review
    ? `Урок не найден — ${brand}`
    : review || items.length === 0
      ? `Повторение — ${brand}`
      : `Урок ${lesson?.index ?? ''} — ${brand}`;

  useEffect(() => {
    document.title = title;
  }, [title]);

  useLayoutEffect(() => {
    if (savedRef.current || state.phase !== 'done' || items.length === 0) return;
    savedRef.current = true;
    saveLesson(state, lesson?.id ?? null, new Date(), (itemId) => ITEMS.get(itemId)?.skill);
    void syncProgress();
    // Идеальный коммит — салют; повторение и урок с ошибками празднуем скромнее
    if (!review && summarize(state).perfect) celebrate();
    else burst();
  }, [state, items.length, lesson?.id, review]);

  if (!review && !lesson) {
    return (
      <div className="lesson-end">
        <h1>Урок не найден</h1>
        <Link to={paths.home} className="btn btn--primary">На путь</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="lesson-end">
        <h1>Повторять пока нечего</h1>
        <p>Пройди урок на пути — навыки появятся здесь, когда придёт время их освежить.</p>
        <Link to={paths.home} className="btn btn--primary">На путь</Link>
      </div>
    );
  }

  if (state.phase === 'done') {
    const summary = summarize(state);
    const streak = currentStreak(Object.keys(progress.activity), localDay(now));
    return (
      <div className="lesson-end">
        <h1 className={!review && summary.perfect ? 'lesson-end__perfect' : undefined}>
          {review ? 'Повторение завершено' : summary.perfect ? 'Идеальный коммит' : 'Коммит принят'}
        </h1>
        {lesson && <p className="lesson-end__hash">commit {lesson.hash}</p>}
        <dl className="lesson-end__stats">
          <div><dt>XP</dt><dd>+{lessonXp(summary)}</dd></div>
          <div><dt>С первой попытки</dt><dd>{Math.round(summary.accuracy * 100)}%</dd></div>
          <div><dt>Стрик</dt><dd>{streak} дн.</dd></div>
        </dl>
        {progressPersistFailed() && (
          <p className="lesson-end__warn">Браузер не дал записать прогресс. В этом сеансе он есть, после закрытия вкладки может пропасть.</p>
        )}
        <button type="button" className="btn btn--primary" onClick={() => navigate(paths.home)}>Готово</button>
      </div>
    );
  }

  const item = currentItem(state);
  const revealed = state.phase === 'feedback';
  const graded = item?.kind === 'exercise' ? item.exercise : item?.quiz;
  const repeat = item ? state.results[item.id] !== undefined && !revealed : false;

  return (
    <div className="lesson">
      <header className="lesson__bar">
        <button type="button" className="icon-btn" aria-label="Закрыть урок" onClick={() => navigate(paths.home)}>
          ×
        </button>
        <div className="progress" aria-label="Прогресс урока">
          <div className="progress__bar" style={{ width: `${sessionProgress(state) * 100}%` }} />
        </div>
        {state.combo >= 3 && <span className="lesson__combo">×{state.combo}</span>}
      </header>
      <div className="lesson__body" ref={bodyRef}>
        {repeat && <p className="lesson__repeat">Повтор ошибки</p>}
        {item && (
          <LessonItemView
            key={`${item.id}:${state.position}`}
            item={item}
            revealed={revealed}
            onAnswer={(outcome, feedback, meta, parts) => {
              if (outcome !== 'again') burst(bodyRef.current);
              dispatch({ type: 'answer', outcome, meta, parts });
              if (!feedback) dispatch({ type: 'continue' });
            }}
          />
        )}
      </div>
      {revealed && graded && state.last && (
        <div className={`lesson__feedback ${state.last.correct ? 'is-correct' : 'is-wrong'}`}>
          <p className="lesson__feedback-title">
            {item && state.results[item.id]?.parts?.some((part) => part.outcome === 'again')
              ? 'Пропущенные части ушли в повторение'
              : feedbackLine(state.last.correct, state.combo, state.position)}
          </p>
          {!state.last.correct && <p className="lesson__feedback-answer">Правильно: {correctAnswerText(graded)}</p>}
          <p>{graded.explanation}</p>
          {item?.kind === 'card' && paths.question && (
            <p className="task__theory">
              <Link to={paths.question(item.question.slug)}>Полный разбор</Link>
            </p>
          )}
          <button type="button" className="btn btn--primary demo-submit" onClick={() => dispatch({ type: 'continue' })}>
            Дальше
          </button>
        </div>
      )}
    </div>
  );
}
