const listeners = new Set();
export function burst() {
    listeners.forEach((l) => l('burst'));
}
export function celebrate() {
    listeners.forEach((l) => l('celebrate'));
}
export function subscribeConfetti(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}
