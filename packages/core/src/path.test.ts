import { join } from 'node:path';
import { UNITS } from '@rr/content';
import { PRODUCT_CATALOG } from '@rr/content/product';
import { loadExercises, loadQuestions } from '@rr/content/node';
import { describe, expect, test } from 'vitest';
import { checkAnswer, gradeSlots } from './check.ts';
import { buildPath, cardSkill, dueCount, itemsById, lessonItems, lessonStatus, QUESTIONS_PER_LESSON, reviewItems } from './path.ts';
import { foldRuns } from './runs.ts';
import { review, type StoredCard } from './srs.ts';

const content = { units: UNITS, questions: loadQuestions(), exercises: loadExercises() };
const path = buildPath(content);

describe('путь обучения', () => {
  test('каждый вопрос попадает ровно в один урок', () => {
    const slugs = path.flatMap((u) => u.lessons.flatMap((l) => l.questions.map((q) => q.slug)));
    expect(slugs).toHaveLength(content.questions.length);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  test('уроки небольшие, id и хеши уникальны', () => {
    const lessons = path.flatMap((u) => u.lessons);
    for (const l of lessons) expect(l.questions.length).toBeLessThanOrEqual(QUESTIONS_PER_LESSON);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
    expect(new Set(lessons.map((l) => l.hash)).size).toBe(lessons.length);
  });

  test('внутри юнита вопросы идут от junior к senior', () => {
    const rank: Record<string, number> = { junior: 0, middle: 1, senior: 2 };
    for (const unit of path) {
      const levels = unit.lessons.flatMap((l) => l.questions.map((q) => rank[q.level]));
      expect(levels).toEqual([...levels].sort((a, b) => a - b));
    }
  });

  test('quiz не становится отдельным заданием, а прикрепляется к карточке вопроса', () => {
    const lesson = path.flatMap((u) => u.lessons).find((l) => l.questions.some((q) => q.slug === 'keys'))!;
    const items = lessonItems(lesson);
    expect(items.some((i) => i.kind === 'exercise' && i.exercise.type === 'quiz')).toBe(false);
    const card = items.find((i) => i.id === 'q:keys');
    expect(card?.kind === 'card' && card.quiz?.id).toBe('keys-quiz');
  });

  test('в уроке упражнения идут перед карточкой своего вопроса', () => {
    const lesson = path.flatMap((u) => u.lessons).find((l) => l.exercises.some((e) => e.id === 'hook-after-early-return'))!;
    const ids = lessonItems(lesson).map((i) => i.id);
    expect(ids.indexOf('ex:hook-after-early-return')).toBeLessThan(ids.indexOf('q:rules-of-hooks'));
  });

  test('урок пройден, когда отвечены все его вопросы, — независимо от id урока', () => {
    const unit = path.find((u) => u.lessons.length >= 3)!;
    const [first, second] = unit.lessons;
    const answered = new Set(first.questions.map((question) => cardSkill(question)));
    const has = (skill: string) => answered.has(skill);
    expect(lessonStatus(unit, 0, has)).toBe('done');
    expect(lessonStatus(unit, 1, has)).toBe('next');
    expect(lessonStatus(unit, 2, has)).toBe('locked');
    // Новый вопрос в первом уроке (банк пополнился) — урок снова не пройден
    answered.delete(cardSkill(first.questions.at(-1)!));
    expect(lessonStatus(unit, 0, has)).toBe('next');
    expect(lessonStatus(unit, 1, has)).toBe('locked');
    expect(second.id).toBe(`${unit.id}-2`);
  });
});

describe('каталог со своими уровнями и префиксом', () => {
  test('уроки и навыки продукта не называются как уроки React', () => {
    const root = join(import.meta.dirname, '../../content/catalogs/product');
    const product = buildPath({
      units: PRODUCT_CATALOG.units,
      questions: loadQuestions(join(root, 'questions'), PRODUCT_CATALOG.levels.map((level) => level.id)),
      exercises: loadExercises(join(root, 'exercises')),
      levels: PRODUCT_CATALOG.levels.map((level) => level.id),
      lessonPrefix: PRODUCT_CATALOG.lessonPrefix,
    });
    expect(product.map((unit) => unit.lessons.map((lesson) => lesson.id))).toEqual([
      ['product-discovery-1', 'product-discovery-2', 'product-discovery-3', 'product-discovery-4'],
      ['product-research-1', 'product-research-2', 'product-research-3'],
      ['product-metrics-1', 'product-metrics-2', 'product-metrics-3', 'product-metrics-4'],
      ['product-delivery-1', 'product-delivery-2', 'product-delivery-3', 'product-delivery-4'],
      ['product-growth-1', 'product-growth-2', 'product-growth-3', 'product-growth-4'],
      ['product-analytics-1', 'product-analytics-2', 'product-analytics-3'],
      ['product-templates-1', 'product-templates-2', 'product-templates-3', 'product-templates-4', 'product-templates-5', 'product-templates-6', 'product-templates-7'],
    ]);
    expect(product.flatMap((unit) => unit.lessons).every((lesson) => lesson.id.startsWith('product-'))).toBe(true);
    expect(product.flatMap((unit) => unit.lessons).some((lesson) => lesson.id.startsWith('core-'))).toBe(false);
    const first = lessonItems(product[0].lessons[0]).find((item) => item.kind === 'card');
    expect(first?.skill).toBe('product:q:problem-brief');
    expect(product[0].lessons[0].questions.map((q) => q.level)).toEqual(['practice', 'practice', 'practice']);
  });
});

describe('повторение', () => {
  const t0 = new Date('2026-10-01T09:00:00');
  const later = new Date('2026-12-01T09:00:00');

  test('ошибки из backlog идут первыми, затем навыки к повторению, по одному на навык', () => {
    const cards = new Map<string, StoredCard>([
      ['rules-of-hooks', review(undefined, 'good', t0)],
      ['q:jsx', review(undefined, 'good', t0)],
    ]);
    const items = reviewItems({ content, cards, backlog: ['q:keys'], now: later });
    expect(items[0].id).toBe('q:keys');
    // для навыка с упражнением берём упражнение, а не карточку
    expect(items.slice(1).map((i) => i.id).sort()).toEqual(['ex:hook-after-early-return', 'q:jsx']);
    expect(dueCount(cards, later)).toBe(2);
    expect(dueCount(cards, t0)).toBe(0);
  });

  test('неизвестные id в backlog пропускаются', () => {
    expect(reviewItems({ content, cards: new Map(), backlog: ['ex:deleted'], now: t0 })).toEqual([]);
  });

  test('промах по «без фиксированной задержки» ставит в повтор одну часть, а не весь бургер', () => {
    const lesson = path.flatMap((unit) => unit.lessons).find((item) => item.exercises.some((exercise) => exercise.id === 'use-deferred-value-assemble'));
    if (!lesson) throw new Error('сборка не попала в урок');
    const ids = lessonItems(lesson).map((item) => item.id);
    expect(ids).toContain('ex:use-deferred-value-assemble');
    expect(ids).not.toContain('ex:deferred-no-delay-part');

    const burger = lesson.exercises.find((exercise) => exercise.id === 'use-deferred-value-assemble');
    if (!burger || burger.type !== 'assemble') throw new Error('ожидалась сборка');
    const placed = Object.fromEntries(burger.slots.map((slot) => [slot.id, slot.chip]));
    placed.absent = 'fixed-pause';
    expect(checkAnswer(burger, { kind: 'slots', placed })).toBe(false);
    const parts = gradeSlots(burger, placed).map((grade) => ({
      itemId: `ex:${grade.reviewId}`,
      outcome: grade.ok ? 'good' as const : 'again' as const,
    }));
    expect(parts.filter((part) => part.outcome === 'again').map((part) => part.itemId)).toEqual(['ex:deferred-no-delay-part']);

    const byId = itemsById(content);
    const folded = foldRuns(
      [{
        id: 'assemble-miss',
        lessonId: lesson.id,
        day: '2026-12-09',
        completedAt: '2026-12-09T09:00:00.000Z',
        results: [{ itemId: 'ex:use-deferred-value-assemble', first: 'again', attempts: 1, parts }],
      }],
      (itemId) => byId.get(itemId)?.skill,
    );
    expect(folded.backlog).toEqual(['ex:deferred-no-delay-part']);
    expect(folded.cards['deferred-value-assemble']).toBeUndefined();
    expect(folded.cards['deferred-no-delay']).toBeDefined();
    const review = reviewItems({
      content,
      cards: new Map(Object.entries(folded.cards)),
      backlog: folded.backlog,
      now: new Date('2026-12-09T10:00:00.000Z'),
    });
    expect(review[0]?.id).toBe('ex:deferred-no-delay-part');
    expect(review.some((item) => item.id === 'ex:use-deferred-value-assemble')).toBe(false);
    const part = review[0];
    expect(part?.kind === 'exercise' && part.exercise.type === 'assemble' && part.exercise.slots).toHaveLength(1);
  });
});
