import { createContext, use } from 'react';
export const ProgressContext = createContext(null);
export function useProgress() {
    const ctx = use(ProgressContext);
    if (!ctx)
        throw new Error('useProgress вне ProgressProvider');
    return ctx;
}
