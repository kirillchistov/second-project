import { useState } from 'react';
import type { Exercise } from '@rr/content';
import { shuffle } from '@rr/core';
import { ChoiceButton, Prompt } from './ui';

/**
 * Сборка ответа по ролям. Плашка встаёт в выбранный слот.
 * Пустой слот можно оставить: проверка как раз показывает, какая часть не собрана.
 */
export function AssembleExercise({
  exercise,
  revealed,
  onSubmit,
}: {
  exercise: Extract<Exercise, { type: 'assemble' }>;
  revealed: boolean;
  onSubmit: (placed: Record<string, string>) => void;
}) {
  const [tray] = useState(() => shuffle(exercise.chips));
  const [selected, setSelected] = useState(exercise.slots[0]?.id ?? '');
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const text = new Map(exercise.chips.map((chip) => [chip.id, chip.text]));
  const used = new Set(Object.values(placed));

  const place = (chipId: string) => {
    if (!selected) return;
    setPlaced((prev) => {
      const next = { ...prev };
      for (const [slot, chip] of Object.entries(next)) if (chip === chipId) delete next[slot];
      next[selected] = chipId;
      return next;
    });
    const nextEmpty = exercise.slots.find((slot) => slot.id !== selected && !placed[slot.id]);
    if (nextEmpty) setSelected(nextEmpty.id);
  };

  const clear = (slotId: string) => {
    setPlaced((prev) => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
    setSelected(slotId);
  };

  return (
    <div className="task">
      <Prompt label="Собери ответ" text={exercise.prompt} />
      {!revealed && <p className="task__hint">Нажми плашку — она встанет в выбранный слот. Пустой слот тоже можно проверить.</p>}
      <div className="assemble" aria-label="Слоты ответа">
        {exercise.slots.map((slot) => {
          const chip = placed[slot.id];
          const ok = chip === slot.chip;
          const state = revealed ? (ok ? 'correct' : 'wrong') : undefined;
          return (
            <button
              key={slot.id}
              type="button"
              className={`assemble__slot ${!revealed && selected === slot.id ? 'is-selected' : ''} ${state ? `is-${state}` : ''}`}
              aria-pressed={selected === slot.id}
              disabled={revealed}
              onClick={() => (chip ? clear(slot.id) : setSelected(slot.id))}
            >
              <span className="assemble__role">{slot.role}</span>
              <span className="assemble__chip">{chip ? text.get(chip) : 'Пусто'}</span>
              {revealed && !ok && <span className="assemble__need">Нужно: {text.get(slot.chip)}</span>}
            </button>
          );
        })}
      </div>
      {!revealed && (
        <div className="choices" aria-label="Плашки">
          {tray
            .filter((chip) => !used.has(chip.id))
            .map((chip) => (
              <ChoiceButton key={chip.id} onClick={() => place(chip.id)}>
                {chip.text}
              </ChoiceButton>
            ))}
        </div>
      )}
      {!revealed && (
        <button type="button" className="btn btn--primary demo-submit" onClick={() => onSubmit(placed)}>
          Проверить
        </button>
      )}
    </div>
  );
}
