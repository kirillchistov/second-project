import { ArrangeExercise } from './ArrangeExercise';
import { CardExercise } from './CardExercise';
import { ChoiceExercise } from './ChoiceExercise';
import { FillTokensExercise } from './FillTokensExercise';
import { FindBugExercise } from './FindBugExercise';
/** Выбирает компонент под тип элемента урока. */
export function LessonItemView({ item, revealed, onAnswer, }) {
    if (item.kind === 'card')
        return <CardExercise question={item.question} quiz={item.quiz} revealed={revealed} onAnswer={onAnswer}/>;
    const onSubmit = (correct) => onAnswer(correct ? 'good' : 'again', true);
    const ex = item.exercise;
    switch (ex.type) {
        case 'quiz':
            // quiz проходится внутри карточки вопроса, отдельным заданием не встречается
            return null;
        case 'predict-output':
        case 'choose-tool':
            return <ChoiceExercise exercise={ex} revealed={revealed} onSubmit={onSubmit}/>;
        case 'find-bug':
            return <FindBugExercise exercise={ex} revealed={revealed} onSubmit={onSubmit}/>;
        case 'fill-tokens':
            return <FillTokensExercise exercise={ex} revealed={revealed} onSubmit={onSubmit}/>;
        case 'order':
        case 'parsons':
            return <ArrangeExercise exercise={ex} revealed={revealed} onSubmit={onSubmit}/>;
    }
}
