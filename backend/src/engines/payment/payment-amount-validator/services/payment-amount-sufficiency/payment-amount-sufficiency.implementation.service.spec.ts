import { PaymentAmountErrorCode } from '../../types/payment-amount-error-code.enum.js';
import { PaymentAmountInvariantsServiceImpl } from '../payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';

describe('PaymentAmountSufficiencyServiceImpl', () => {
  const invariants = new PaymentAmountInvariantsServiceImpl();
  const validation = new PaymentAmountValidationServiceImpl(invariants);
  const sufficiency = new PaymentAmountSufficiencyServiceImpl(
    invariants,
    validation,
  );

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

  it.each([
    [1210, 800, false, 410],
    [1210, 1000, false, 210],
    [1210, 0, false, 1210],
    [1210, 1210, true, 0],
    [1210, 2000, true, 0],
    [1, 1, true, 0],
  ])(
    'required %s, provided %s: sufficient %s, outstanding %s',
    (required, provided, sufficient, outstanding) => {
      expect(sufficiency.hasSufficientAmount(required, provided)).toBe(
        sufficient,
      );
      expect(sufficiency.calculateOutstandingAmount(required, provided)).toBe(
        outstanding,
      );
    },
  );

  it('never reports a negative outstanding amount', () => {
    expect(sufficiency.calculateOutstandingAmount(1210, MAX)).toBe(0);
  });

  it('rejects a zero required amount rather than answering', () => {
    expect(() => sufficiency.hasSufficientAmount(0, 100)).toThrow(
      errorWith(PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT),
    );
    expect(() => sufficiency.calculateOutstandingAmount(0, 100)).toThrow(
      errorWith(PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT),
    );
  });

  it.each(INVALID_AMOUNTS)(
    'rejects a provided amount that is %s',
    (_label, amount, code) => {
      expect(() => sufficiency.hasSufficientAmount(1210, bad(amount))).toThrow(
        errorWith(code),
      );
      expect(() =>
        sufficiency.calculateOutstandingAmount(1210, bad(amount)),
      ).toThrow(errorWith(code));
    },
  );

  it('distinguishes an invalid amount from an insufficient one', () => {
    expect(sufficiency.hasSufficientAmount(1210, 1000)).toBe(false);
    expect(() => sufficiency.hasSufficientAmount(1210, -1000)).toThrow(
      errorWith(PaymentAmountErrorCode.NEGATIVE_AMOUNT),
    );
  });
});
