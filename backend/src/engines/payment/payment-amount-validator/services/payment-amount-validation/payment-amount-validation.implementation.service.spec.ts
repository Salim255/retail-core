import { PaymentAmountErrorCode } from '../../types/payment-amount-error-code.enum.js';
import { PaymentAmountInvariantsServiceImpl } from '../payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../payment-amount-validation/payment-amount-validation.implementation.service.js';

describe('PaymentAmountValidationServiceImpl', () => {
  const invariants = new PaymentAmountInvariantsServiceImpl();
  const validation = new PaymentAmountValidationServiceImpl(invariants);

  const errorWith = (code: PaymentAmountErrorCode) =>
    expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;
  const MAX = Number.MAX_SAFE_INTEGER;

  /** Invalid monetary values and the first rule each one breaks. */
  const INVALID_AMOUNTS: readonly [string, unknown, PaymentAmountErrorCode][] =
    [
      ['a numeric string', '1210', PaymentAmountErrorCode.NON_NUMERIC_AMOUNT],
      ['null', null, PaymentAmountErrorCode.NON_NUMERIC_AMOUNT],
      ['undefined', undefined, PaymentAmountErrorCode.NON_NUMERIC_AMOUNT],
      ['NaN', Number.NaN, PaymentAmountErrorCode.NON_NUMERIC_AMOUNT],
      ['Infinity', Infinity, PaymentAmountErrorCode.NON_NUMERIC_AMOUNT],
      ['-Infinity', -Infinity, PaymentAmountErrorCode.NON_NUMERIC_AMOUNT],
      ['a fractional cent', 12.5, PaymentAmountErrorCode.FRACTIONAL_AMOUNT],
      ['a negative fraction', -0.5, PaymentAmountErrorCode.FRACTIONAL_AMOUNT],
      ['above the safe range', MAX + 1, PaymentAmountErrorCode.UNSAFE_AMOUNT],
      ['far above the safe range', 1e20, PaymentAmountErrorCode.UNSAFE_AMOUNT],
      ['negative', -100, PaymentAmountErrorCode.NEGATIVE_AMOUNT],
    ];

  describe('validateMonetaryAmount', () => {
    it.each([0, 1, 1210, 100000, MAX])('accepts %s', (amount) => {
      expect(() => validation.validateMonetaryAmount(amount)).not.toThrow();
    });
    it.each(INVALID_AMOUNTS)('rejects %s', (_label, amount, code) => {
      expect(() => validation.validateMonetaryAmount(bad(amount))).toThrow(
        errorWith(code),
      );
    });
  });

  describe('validateRequiredAmount', () => {
    it.each([1, 1210, MAX])('accepts %s', (amount) => {
      expect(() => validation.validateRequiredAmount(amount)).not.toThrow();
    });
    it('rejects zero: a payment must require something', () => {
      expect(() => validation.validateRequiredAmount(0)).toThrow(
        errorWith(PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT),
      );
    });
    it.each(INVALID_AMOUNTS)('rejects %s', (_label, amount, code) => {
      expect(() => validation.validateRequiredAmount(bad(amount))).toThrow(
        errorWith(code),
      );
    });
  });
});
