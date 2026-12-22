import { deepFreeze } from './deep-freeze.utils.js';

describe('deepFreeze', () => {
  it('freezes nested objects and arrays at every depth', () => {
    const value = {
      state: { items: [{ quantity: 1, tags: ['a'] }] },
      change: { delta: 1 },
    };
    deepFreeze(value);

    expect(Object.isFrozen(value)).toBe(true);
    expect(Object.isFrozen(value.state)).toBe(true);
    expect(Object.isFrozen(value.state.items)).toBe(true);
    expect(Object.isFrozen(value.state.items[0])).toBe(true);
    expect(Object.isFrozen(value.state.items[0].tags)).toBe(true);
    expect(Object.isFrozen(value.change)).toBe(true);
  });

  it('returns the same value, so it can wrap a literal', () => {
    const value = { a: 1 };
    expect(deepFreeze(value)).toBe(value);
  });

  it('walks into objects that were only shallow-frozen', () => {
    const inner = { quantity: 1 };
    const outer = Object.freeze({ inner });
    deepFreeze(outer);
    expect(Object.isFrozen(inner)).toBe(true);
  });

  it('prevents changes deep inside the value', () => {
    const value = deepFreeze({ items: [{ quantity: 1 }] });
    expect(() => {
      (value.items[0] as { quantity: number }).quantity = 2;
    }).toThrow(TypeError);
    expect(() => {
      (value.items as { quantity: number }[]).push({ quantity: 3 });
    }).toThrow(TypeError);
  });

  it('handles circular references', () => {
    const node: { self?: unknown; list: unknown[] } = { list: [] };
    node.self = node;
    node.list.push(node);
    expect(() => deepFreeze(node)).not.toThrow();
    expect(Object.isFrozen(node.list)).toBe(true);
  });

  it.each([1, 'text', null, undefined, true])(
    'returns the primitive %s unchanged',
    (primitive) => {
      expect(deepFreeze(primitive)).toBe(primitive);
    },
  );
});
