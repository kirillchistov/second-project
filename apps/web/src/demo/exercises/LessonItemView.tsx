import type { AnswerMeta, LessonItem, Outcome, PartResult } from '@rr/core';
import { gradeSlots } from '@rr/core';
import { ArrangeExercise } from './ArrangeExercise';
import { AssembleExercise } from './AssembleExercise';
import { CardExercise } from './CardExercise';
import { ChoiceExercise } from './ChoiceExercise';
import { FillTokensExercise } from './FillTokensExercise';
import { FindBugExercise } from './FindBugExercise';

export function LessonItemView({
  item,
  revealed,
  onAnswer,
}: {
  item: LessonItem;
  revealed: boolean;
  onAnswer: (outcome: Outcome, feedback: boolean, meta?: AnswerMeta, parts?: PartResult[]) => void;
}) {
  if (item.kind === 'card') {
    return (
      <CardExercise
        question={item.question}
        quiz={item.quiz}
        revealed={revealed}
        onAnswer={(outcome, feedback) => onAnswer(outcome, feedback, { mode: item.quiz ? 'quiz' : 'explain', hints: 0 })}
      />
    );
  }

  const onSubmit = (correct: boolean) => onAnswer(correct ? 'good' : 'again', true);
  const exercise = item.exercise;
  switch (exercise.type) {
    case 'quiz':
      return null;
    case 'predict-output':
    case 'choose-tool':
      return <ChoiceExercise exercise={exercise} revealed={revealed} onSubmit={onSubmit} />;
    case 'find-bug':
      return <FindBugExercise exercise={exercise} revealed={revealed} onSubmit={onSubmit} />;
    case 'fill-tokens':
      return <FillTokensExercise exercise={exercise} revealed={revealed} onSubmit={onSubmit} />;
    case 'order':
    case 'parsons':
      return <ArrangeExercise exercise={exercise} revealed={revealed} onSubmit={onSubmit} />;
    case 'assemble':
      return (
        <AssembleExercise
          exercise={exercise}
          revealed={revealed}
          onSubmit={(placed) => {
            const grades = gradeSlots(exercise, placed);
            const parts = grades.flatMap((grade) =>
              grade.reviewId ? [{ itemId: `ex:${grade.reviewId}`, outcome: grade.ok ? 'good' as const : 'again' as const }] : [],
            );
            onAnswer(grades.every((grade) => grade.ok) ? 'good' : 'again', true, undefined, parts.length ? parts : undefined);
          }}
        />
      );
  }
}
