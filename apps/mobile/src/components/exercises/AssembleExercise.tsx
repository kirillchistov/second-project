import { Button, OptionCard, Prompt } from '@/components/ui';
import { useColors } from '@/lib/theme';
import type { Exercise } from '@rr/content';
import { shuffle } from '@rr/core';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/** Сборка ответа по ролям. Плашка встаёт в выбранный слот, пустой слот можно оставить. */
export function AssembleExercise({
  exercise,
  revealed,
  onSubmit,
}: {
  exercise: Extract<Exercise, { type: 'assemble' }>;
  revealed: boolean;
  onSubmit: (placed: Record<string, string>) => void;
}) {
  const c = useColors();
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

  return (
    <View style={styles.root}>
      <Prompt label="Собери ответ" text={exercise.prompt} />
      {!revealed && (
        <Text style={[styles.hint, { color: c.textMuted }]}>Нажми плашку — она встанет в выбранный слот. Пустой слот тоже можно проверить.</Text>
      )}
      <View style={styles.slots} accessibilityLabel="Слоты ответа">
        {exercise.slots.map((slot) => {
          const chip = placed[slot.id];
          const ok = chip === slot.chip;
          const state = revealed ? (ok ? 'correct' : 'wrong') : undefined;
          const border = state === 'correct' ? c.success : state === 'wrong' ? c.danger : selected === slot.id ? c.accent : c.border;
          const bg = state === 'correct' ? c.successSoft : state === 'wrong' ? c.dangerSoft : selected === slot.id ? c.accentSoft : c.surface;
          return (
            <Pressable
              key={slot.id}
              accessibilityRole="button"
              accessibilityState={{ selected: selected === slot.id, disabled: revealed }}
              disabled={revealed}
              onPress={() => {
                if (!chip) {
                  setSelected(slot.id);
                  return;
                }
                setPlaced((prev) => {
                  const next = { ...prev };
                  delete next[slot.id];
                  return next;
                });
                setSelected(slot.id);
              }}
              style={[styles.slot, { borderColor: border, backgroundColor: bg }]}
            >
              <Text style={[styles.role, { color: c.textMuted }]}>{slot.role}</Text>
              <Text style={[styles.chip, { color: c.text }]}>{chip ? text.get(chip) : 'Пусто'}</Text>
              {revealed && !ok && <Text style={[styles.need, { color: c.textMuted }]}>Нужно: {text.get(slot.chip)}</Text>}
            </Pressable>
          );
        })}
      </View>
      {!revealed && (
        <View style={styles.tray} accessibilityLabel="Плашки">
          {tray
            .filter((chip) => !used.has(chip.id))
            .map((chip) => (
              <OptionCard key={chip.id} onPress={() => place(chip.id)}>
                {chip.text}
              </OptionCard>
            ))}
        </View>
      )}
      {!revealed && <Button title="Проверить" onPress={() => onSubmit(placed)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 16 },
  hint: { textAlign: 'center', fontSize: 14 },
  slots: { gap: 8 },
  slot: { gap: 4, padding: 12, borderWidth: 2, borderStyle: 'dashed', borderRadius: 14 },
  role: { fontSize: 13, fontWeight: '700' },
  chip: { fontSize: 16, fontWeight: '600' },
  need: { fontSize: 13 },
  tray: { gap: 8 },
});
