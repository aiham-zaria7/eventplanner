import React from 'react';

export function useLocalStorage<Type>(keyName: string, defaultValue: Type) {
  const [storedValue, setStoredValue] = React.useState<Type>(() => {
    try {
      const value = window.localStorage.getItem(keyName);
      if (value) {
        return JSON.parse(value) as Type;
      } else {
        window.localStorage.setItem(keyName, JSON.stringify(defaultValue));
        return defaultValue;
      }
    } catch {
      return defaultValue;
    }
  });

  const setValue = (newValue: Type) => {
    try {
      window.localStorage.setItem(keyName, JSON.stringify(newValue));
    } catch {
      // Fehler werden ignoriert
    }
    setStoredValue(newValue);
  };

  return [storedValue, setValue] as const;
}
