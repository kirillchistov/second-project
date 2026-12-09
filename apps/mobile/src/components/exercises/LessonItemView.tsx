import type { AnswerMeta, LessonItem, Outcome, PartResult } from '@rr/core';
import { gradeSlots } from '@rr/core';
import { ArrangeExercise } from './ArrangeExercise';
import { AssembleExercise } from './AssembleExercise';
import { CardExercise } from './CardExercise';
import { ChoiceExercise } from './ChoiceExercise';
import { FillTokensExercise } from './FillTokensExercise';
import { FindBugExercise } from './FindBugExercise';

/** Выбирает компонент под тип элемента урока. */
export function LessonItemView({
  item,
  revealed,
  onAnswer,
}: {
  item: LessonItem;
  revealed: boolean;
  /** `feedback` — показать панель разбора; самооценка карточки разбора не требует */
  onAnswer: (outcome: Outcome, feedback: boolean, meta?: AnswerMeta, parts?: PartResult[]) => void;
}) {
  if (item.kind === 'card') return <CardExercise question={item.question} quiz={item.quiz} revealed={revealed} onAnswer={onAnswer} />;

  const onSubmit = (correct: boolean) => onAnswer(correct ? 'good' : 'again', true);
  const ex = item.exercise;
  switch (ex.type) {
    case 'quiz':
      // quiz проходится внутри карточки вопроса, отдельным заданием не встречается
      return null;
    case 'predict-output':
    case 'choose-tool':
      return <ChoiceExercise exercise={ex} revealed={revealed} onSubmit={onSubmit} />;
    case 'find-bug':
      return <FindBugExercise exercise={ex} revealed={revealed} onSubmit={onSubmit} />;
    case 'fill-tokens':
      return <FillTokensExercise exercise={ex} revealed={revealed} onSubmit={onSubmit} />;
    case 'order':
    case 'parsons':
      return <ArrangeExercise exercise={ex} revealed={revealed} onSubmit={onSubmit} />;
    case 'assemble':
      return (
        <AssembleExercise
          exercise={ex}
          revealed={revealed}
          onSubmit={(placed) => {
            const grades = gradeSlots(ex, placed);
            const parts = grades.flatMap((grade) =>
              grade.reviewId ? [{ itemId: `ex:${grade.reviewId}`, outcome: grade.ok ? 'good' as const : 'again' as const }] : [],
            );
            onAnswer(grades.every((grade) => grade.ok) ? 'good' : 'again', true, undefined, parts.length ? parts : undefined);
          }}
        />
      );
  }
}
