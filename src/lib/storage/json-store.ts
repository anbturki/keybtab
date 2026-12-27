import { useSyncExternalStore } from "react";

export interface JsonStore<T> {
  useValue: () => T;
  read: () => T;
  write: (value: T) => boolean;
  clear: () => void;
}

export function createJsonStore<T>(
  key: string,
  serverValue: T,
  fallbackOnPage: () => T = () => serverValue,
): JsonStore<T> {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cachedValue: T | undefined;

  function readRaw(): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function parse(raw: string | null): T {
    const fallback = fallbackOnPage();
    if (raw === null) {
      return fallback;
    }
    try {
      return { ...fallback, ...JSON.parse(raw) };
    } catch {
      return fallback;
    }
  }

  function read(): T {
    const raw = readRaw();
    if (cachedValue === undefined || raw !== cachedRaw) {
      cachedRaw = raw;
      cachedValue = parse(raw);
    }
    return cachedValue;
  }

  function notify(): void {
    for (const listener of listeners) {
      listener();
    }
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  }

  function write(value: T): boolean {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      return false;
    }
    notify();
    return true;
  }

  function clear(): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      return;
    }
    notify();
  }

  function useValue(): T {
    return useSyncExternalStore(subscribe, read, () => serverValue);
  }

  return { useValue, read, write, clear };
}
