"use client";

import { useCallback, useSyncExternalStore } from 'react';

// This function is defined outside the hook to ensure it's stable
// and doesn't get recreated on every render.
function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('storage', callback);
  };
}

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {

  // getSnapshot is memoized with useCallback. Its dependencies (key, initialValue)
  // are the values that determine the stored item.
  const getSnapshot = useCallback(() => {
    // During server-side rendering, window is not available.
    // Return the initialValue as a fallback.
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      // If the item exists in localStorage, parse it. Otherwise, return the initialValue.
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key “${key}”:`, error);
      return initialValue;
    }
  }, [key, initialValue]);

  // useSyncExternalStore is the core of the hook. It subscribes to storage events
  // and gets the current value using getSnapshot.
  // The third argument is a function to get the server-side snapshot, which is just the initialValue.
  const storedValue = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => initialValue
  );

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      // Do nothing on the server.
      if (typeof window === 'undefined') {
        console.warn(`Tried setting localStorage key “${key}” even though environment is not a client`);
        return;
      }

      try {
        // Get the current value from localStorage to handle the case where `value` is a function.
        const currentValue = getSnapshot();
        const newValue = value instanceof Function ? value(currentValue) : value;
        
        // Save the new value to localStorage.
        window.localStorage.setItem(key, JSON.stringify(newValue));
        
        // Dispatch a storage event to notify other tabs/windows and this hook instance.
        window.dispatchEvent(new StorageEvent('storage', { key }));
      } catch (error) {
        console.warn(`Error setting localStorage key “${key}”:`, error);
      }
    },
    [key, getSnapshot]
  );

  return [storedValue, setValue];
}

export default useLocalStorage;
