import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
const KEY = 'card-mode';
const listeners = new Set();
function read() {
    const value = Storage.getItemSync(KEY);
    return value === 'voice' || value === 'explain' || value === 'quiz' ? value : 'ask';
}
let cardMode = read();
export function setCardMode(mode) {
    cardMode = mode;
    Storage.setItemSync(KEY, mode);
    listeners.forEach((l) => l());
}
export function useCardMode() {
    return useSyncExternalStore((cb) => {
        listeners.add(cb);
        return () => listeners.delete(cb);
    }, () => cardMode);
}
