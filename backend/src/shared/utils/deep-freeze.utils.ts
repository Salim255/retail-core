/**
 * Freezes a value and everything it contains: nested objects, arrays and
 * their elements, at any depth. Unlike Object.freeze, which only freezes
 * the top level, nothing reachable from the result can be modified.
 *
 * Freezes in place and returns the same value, so it can wrap a literal:
 * `return deepFreeze({ state, change: { ... } })`. Already-frozen parts are
 * still walked (a shallow-frozen object may hold mutable children), and
 * shared or circular references are visited once.
 */
export function deepFreeze<T>(value: T): T {
  freezeRecursively(value, new WeakSet<object>());
  return value;
}

function freezeRecursively(value: unknown, visited: WeakSet<object>): void {
  if (typeof value !== 'object' || value === null || visited.has(value)) {
    return;
  }
  visited.add(value);
  for (const key of Reflect.ownKeys(value)) {
    freezeRecursively((value as Record<PropertyKey, unknown>)[key], visited);
  }
  Object.freeze(value);
}
