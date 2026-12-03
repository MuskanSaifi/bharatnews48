const store = new Map<string, { at: number; value: unknown }>();

export function readMemo<T>(key: string, ttlMs: number): T | null {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > ttlMs) {
    store.delete(key);
    return null;
  }
  return hit.value as T;
}

export function writeMemo(key: string, value: unknown) {
  store.set(key, { at: Date.now(), value });
}

export function clearMemo(prefix?: string) {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}
