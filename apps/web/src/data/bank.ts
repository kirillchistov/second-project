import type { Exercise, Question, QuizExercise } from '@rr/content';
import { readCatalogChoice } from '../catalog/choice';
import { exercises as productExercises } from './exercises.product';
import { exercises as reactExercises } from './exercises.react';
import { QUESTIONS as PRODUCT_QUESTIONS } from './questions.product';
import { QUESTIONS as REACT_QUESTIONS } from './questions.react';
import { quizByQuestion as reactQuizzes } from './quizzes.react';

function quizMap(list: readonly Exercise[]): Map<string, QuizExercise> {
  const map = new Map<string, QuizExercise>();
  for (const exercise of list) {
    if (exercise.type === 'quiz' && exercise.question && !map.has(exercise.question)) map.set(exercise.question, exercise);
  }
  return map;
}

const choice = readCatalogChoice();

export const QUESTIONS: Question[] = choice === 'product' ? PRODUCT_QUESTIONS : choice === 'marketing' ? [] : REACT_QUESTIONS;
export const exercises: Exercise[] = choice === 'product' ? productExercises : choice === 'marketing' ? [] : reactExercises;
export const quizByQuestion: Map<string, QuizExercise> = choice === 'react' ? reactQuizzes : quizMap(exercises);
