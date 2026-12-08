import { CODE_FONT, fitCodeFontSize, stepCodeFont } from '@rr/core';
import Storage from 'expo-sqlite/kv-store';
import { useCallback, useState, useSyncExternalStore } from 'react';
const KEY = 'code-font';
const listeners = new Set();
function read() {
    try {
        const saved = JSON.parse(Storage.getItemSync(KEY) ?? 'null');
        if (saved && (saved.mode === 'fit' || saved.mode === 'manual') && typeof saved.size === 'number')
            return saved;
    }
    catch {
        // повреждённое значение — вернёмся к умолчанию
    }
    return { mode: 'fit', size: CODE_FONT.default };
}
let setting = read();
function save(next) {
    setting = next;
    Storage.setItemSync(KEY, JSON.stringify(next));
    listeners.forEach((l) => l());
}
export function useCodeFont() {
    return useSyncExternalStore((cb) => {
        listeners.add(cb);
        return () => listeners.delete(cb);
    }, () => setting);
}
/** «−»/«+» переходят в ручной режим, начиная от того кегля, что сейчас на экране. */
export function stepCodeFontFrom(current, direction) {
    save({ mode: 'manual', size: stepCodeFont(current, direction) });
}
export function fitCodeFont() {
    save({ ...setting, mode: 'fit' });
}
/**
 * Кегль для конкретного блока: в режиме fit зависит от ширины блока, поэтому её меряем через onLayout.
 * extraEm — колонка номеров строк (растёт с кеглем), extraPx — отступы и рамка.
 */
export function useCodeFontSize(maxChars, extra = {}) {
    const font = useCodeFont();
    const [width, setWidth] = useState(0);
    const onLayout = useCallback((e) => setWidth(e.nativeEvent.layout.width), []);
    const size = font.mode === 'manual' ? font.size : fitCodeFontSize({ width, maxChars, extraEm: extra.em, extraPx: extra.px });
    return { size, mode: font.mode, onLayout };
}
