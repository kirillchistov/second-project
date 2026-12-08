import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
const TOKEN_KEY = 'session-token';
const USER_KEY = 'session-user';
let state = { status: 'loading' };
const listeners = new Set();
function emit(next) {
    state = next;
    listeners.forEach((l) => l());
}
export function getAccount() {
    return state;
}
export function useAccount() {
    return useSyncExternalStore((cb) => {
        listeners.add(cb);
        return () => listeners.delete(cb);
    }, () => state);
}
export function sessionToken() {
    return state.status === 'signed-in' ? state.token : undefined;
}
/** Вызывается один раз при старте приложения */
export async function loadSession() {
    try {
        const [token, user] = await Promise.all([SecureStore.getItemAsync(TOKEN_KEY), SecureStore.getItemAsync(USER_KEY)]);
        emit(token && user ? { status: 'signed-in', token, user: JSON.parse(user) } : { status: 'guest' });
    }
    catch {
        emit({ status: 'guest' });
    }
}
export async function saveSession(token, user) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    emit({ status: 'signed-in', token, user });
}
export async function clearSession() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    emit({ status: 'guest' });
}
export function markSynced(result) {
    if (state.status !== 'signed-in')
        return;
    emit('at' in result ? { ...state, syncedAt: result.at, syncError: undefined } : { ...state, syncError: result.error });
}
