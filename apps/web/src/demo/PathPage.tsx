import { useState } from 'react';
import { Link } from 'react-router';
import {
  DAILY_GOAL_XP,
  currentStreak,
  dueCount,
  lessonStatus,
  localDay,
  reviewItems,
  type LessonStatus,
  type PathLesson,
  type PathUnit,
} from '@rr/core';
import { SITE_NAME } from '../catalog/site';
import { CONTENT, PATH, topicTitle } from './content';
import { Landing } from './Landing';
import { useLearnPaths } from './learnPaths';
import { useNow } from './now';
import { resetProgress } from './progress';
import { useDemoProgress } from './useProgress';
import { syncProgress } from '../lib/syncProgress';
import { useAccount } from '../lib/session';

const SKIP_LANDING = 'rr-demo-skip-landing';

function landingSkipped(): boolean {
  try {
    return sessionStorage.getItem(SKIP_LANDING) === '1';
  } catch {
    return false;
  }
}

/** Новичку — лендинг; как только появился хоть какой-то прогресс, сразу путь. */
export function PathPage() {
  const paths = useLearnPaths();
  const progress = useDemoProgress();
  const [skipped, setSkipped] = useState(landingSkipped);
  const fresh = Object.keys(progress.cards).length === 0 && Object.keys(progress.activity).length === 0;
  if (!paths.skipLanding && fresh && !skipped) {
    return (
      <>
        <title>React Refresher — тренажёр по React, демо</title>
        <Landing
          onSkip={() => {
            try {
              sessionStorage.setItem(SKIP_LANDING, '1');
            } catch {
              // без sessionStorage лендинг просто покажется снова при перезагрузке
            }
            setSkipped(true);
            window.scrollTo({ top: 0 });
          }}
        />
      </>
    );
  }
  return <Path />;
}

function Path() {
  const paths = useLearnPaths();
  const account = useAccount();
  const progress = useDemoProgress();
  const now = useNow();
  const today = localDay(now);
  const streak = currentStreak(Object.keys(progress.activity), today);
  const xpToday = progress.activity[today] ?? 0;
  const cards = new Map(Object.entries(progress.cards));
  const due = dueCount(cards, now);
  const reviewCount = reviewItems({ content: CONTENT, cards, backlog: progress.backlog, now }).length;

  return (
    <>
        <title>{paths.skipLanding ? `Путь — ${SITE_NAME}` : 'Путь — React Refresher, демо'}</title>
      <header className="page-header">
        <h1>Путь</h1>
        <p className="page-header__lead">
          Уроки и упражнения проверяются в браузере. Голосовой проверки и ИИ здесь нет: ответ выбирается, собирается
          или сверяется с эталоном.{' '}
          {paths.skipLanding
            ? account.status === 'signed-in'
              ? 'Прогоны уроков уходят в аккаунт и подхватываются приложением.'
              : 'Прогресс хранится в этом браузере. Войдите в аккаунт — и те же прогоны появятся в приложении.'
            : 'Прогресс, стрик и повторения хранятся в этом браузере.'}
        </p>
      </header>

      <div className="demo-stats">
        <div>
          <span className="demo-stats__value">{streak}</span>
          <span className="demo-stats__label">дней подряд</span>
        </div>
        <div className="demo-stats__goal">
          <span className="demo-stats__label">
            Цель дня: {Math.min(xpToday, DAILY_GOAL_XP)}/{DAILY_GOAL_XP} XP
          </span>
          <div className="progress" aria-hidden="true">
            <div className="progress__bar" style={{ width: `${Math.min(100, (xpToday / DAILY_GOAL_XP) * 100)}%` }} />
          </div>
        </div>
        <Link to={paths.review} className="btn btn--secondary">
          Повторение{reviewCount > 0 ? ` · ${reviewCount}` : ''}
        </Link>
      </div>
      {due > 0 && <p className="demo-due">Пора освежить {due} навыков.</p>}

      <div className="units">
        {PATH.map((unit) => (
          <Unit key={unit.id} unit={unit} hasSkill={(skill) => skill in progress.cards} />
        ))}
      </div>

      <p className="demo-reset">
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            const signedIn = account.status === 'signed-in';
            const message = signedIn
              ? 'Очистить прогресс в этом браузере? Прогоны в аккаунте останутся и подтянутся снова.'
              : 'Сбросить прогресс в этом браузере? Уроки, стрик и повторения удалятся.';
            if (!window.confirm(message)) return;
            resetProgress();
            if (signedIn) void syncProgress();
          }}
        >
          Сбросить прогресс этого браузера
        </button>
      </p>
    </>
  );
}

function Unit({ unit, hasSkill }: { unit: PathUnit; hasSkill: (skill: string) => boolean }) {
  const statuses = unit.lessons.map((_, index) => lessonStatus(unit, index, hasSkill));
  const completed = statuses.filter((status) => status === 'done').length;
  return (
    <section className="unit">
      <div className="unit__head">
        <p className="unit__branch">feature/{CONTENT.lessonPrefix ? `${CONTENT.lessonPrefix}-` : ''}{unit.id}</p>
        <h2>{unit.title}</h2>
        <p>{unit.goal}</p>
        <div className="unit__meter">
          <div className="progress" aria-hidden="true">
            <div className="progress__bar" style={{ width: `${unit.lessons.length === 0 ? 0 : (completed / unit.lessons.length) * 100}%` }} />
          </div>
          <span>
            {completed}/{unit.lessons.length}
          </span>
        </div>
      </div>
      {unit.lessons.length > 0 && (
        <ol className="commits">
          {unit.lessons.map((lesson, index) => (
            <Commit key={lesson.id} lesson={lesson} status={statuses[index]} last={index === unit.lessons.length - 1} />
          ))}
        </ol>
      )}
    </section>
  );
}

function Commit({ lesson, status, last }: { lesson: PathLesson; status: LessonStatus; last: boolean }) {
  const paths = useLearnPaths();
  const locked = status === 'locked';
  const body = (
    <>
      <span className="commit__hash">
        {lesson.hash} · урок {lesson.index}
        {lesson.exercises.length > 0 ? ` · ${lesson.exercises.length} практ.` : ''}
      </span>
      {lesson.questions.map((question) => (
        <span key={question.slug} className="commit__title">
          <span className="commit__topic">{topicTitle.get(question.topic)}</span>
          {question.title}
        </span>
      ))}
    </>
  );
  return (
    <li className={`commit commit--${status} ${last ? 'is-last' : ''}`}>
      {locked ? (
        <div className="commit__link" aria-disabled="true">{body}</div>
      ) : (
        <Link to={paths.lesson(lesson.id)} className="commit__link">{body}</Link>
      )}
    </li>
  );
}
