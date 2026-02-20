import { useState } from 'react';

export function useLocalStorage(key, initialValue) {
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item !== null ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.warn(`useLocalStorage: error reading key "${key}":`, error);
            return initialValue;
        }
    });

    const setStoredValueFn = (value) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) {
            console.warn(`useLocalStorage: error setting key "${key}":`, error);
        }
    };

    return [storedValue, setStoredValueFn];
}
