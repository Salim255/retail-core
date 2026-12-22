import { hasOnlyFields, isObject } from './payment-lifecycle-manager.utils.js';

describe('payment lifecycle manager utils', () => {
  it('isObject', () => {
    expect(isObject({})).toBe(true);
    expect(isObject(null)).toBe(false);
    expect(isObject('PAY-001')).toBe(false);
  });

  it('hasOnlyFields', () => {
    expect(hasOnlyFields({ paymentId: 'P' }, ['paymentId', 'result'])).toBe(
      true,
    );
    expect(hasOnlyFields({ paymentId: 'P', status: 'X' }, ['paymentId'])).toBe(
      false,
    );
  });
});
