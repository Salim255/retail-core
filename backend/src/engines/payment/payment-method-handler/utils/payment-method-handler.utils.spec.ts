import { CASH_EVIDENCE_FIELDS } from '../constants/payment-method-handler.constants.js';
import {
  calculateCashChange,
  hasOnlyFields,
  isKnownOutcome,
  isObject,
  isPaymentMethodOutcome,
} from './payment-method-handler.utils.js';

describe('payment method handler utils', () => {
  it('isObject', () => {
    expect(isObject({})).toBe(true);
    expect(isObject(null)).toBe(false);
    expect(isObject('x')).toBe(false);
  });

  it('hasOnlyFields', () => {
    expect(hasOnlyFields({ a: 1 }, ['a', 'b'])).toBe(true);
    expect(hasOnlyFields({}, ['a'])).toBe(true);
    expect(hasOnlyFields({ a: 1, c: 2 }, ['a', 'b'])).toBe(false);
  });

  it('isPaymentMethodOutcome', () => {
    expect(isPaymentMethodOutcome('SUCCEEDED')).toBe(true);
    expect(isPaymentMethodOutcome('UNCERTAIN')).toBe(true);
    expect(isPaymentMethodOutcome('PENDING')).toBe(false);
  });

  it('isKnownOutcome ignores inherited keys', () => {
    expect(isKnownOutcome(CASH_EVIDENCE_FIELDS, 'COMPLETED')).toBe(true);
    expect(isKnownOutcome(CASH_EVIDENCE_FIELDS, 'toString')).toBe(false);
    expect(isKnownOutcome(CASH_EVIDENCE_FIELDS, 7)).toBe(false);
  });

  it('calculateCashChange: C = T - R', () => {
    expect(calculateCashChange(2000, 1210)).toBe(790);
    expect(calculateCashChange(1210, 1210)).toBe(0);
  });
});
