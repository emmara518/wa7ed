import { useEffect, useState } from 'react';

/**
 * Like useState, but keeps the value in sessionStorage so checkout details
 * survive navigation between screens (Cart -> Menu -> Cart) and refreshes,
 * while still being cleared when the browser tab is closed.
 */
export function useSessionState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = window.sessionStorage.getItem(key);
      return saved ? (JSON.parse(saved) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [key, value]);

  return [value, setValue] as const;
}
