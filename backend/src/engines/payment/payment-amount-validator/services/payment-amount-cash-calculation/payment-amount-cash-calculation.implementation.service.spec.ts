import { PaymentAmountErrorCode } from '../../types/payment-amount-error-code.enum.js';
import { PaymentAmountInvariantsServiceImpl } from '../payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';

describe('PaymentAmountCashCalculationServiceImpl', () => {
  const invariants = new PaymentAmountInvariantsServiceImpl();
  const validation = new PaymentAmountValidationServiceImpl(invariants);
  const cashCalculation = new PaymentAmountCashCalculationServiceImpl(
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

  describe('calculateCashChange', () => {
    it.each([
      [1210, 1210, 0],
      [1210, 1500, 290],
      [1210, 2000, 790],
      [1210, 5000, 3790],
      [1, 1, 0],
      [1, 100, 99],
    ])('required %s, tendered %s: change %s', (required, tendered, change) => {
      expect(cashCalculation.calculateCashChange(required, tendered)).toBe(
        change,
      );
    });
    it.each([1000, 1209, 0])(
      'rejects an insufficient tender of %s',
      (tendered) => {
        expect(() =>
          cashCalculation.calculateCashChange(1210, tendered),
        ).toThrow(
          errorWith(PaymentAmountErrorCode.INSUFFICIENT_PAYMENT_AMOUNT),
        );
      },
    );
    it.each(INVALID_AMOUNTS)(
      'rejects a tender that is %s',
      (_label, amount, code) => {
        expect(() =>
          cashCalculation.calculateCashChange(1210, bad(amount)),
        ).toThrow(errorWith(code));
      },
    );
    it('rejects a zero required amount', () => {
      expect(() => cashCalculation.calculateCashChange(0, 2000)).toThrow(
        errorWith(PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT),
      );
    });
    it('works up to the largest safe tender', () => {
      expect(cashCalculation.calculateCashChange(1, MAX)).toBe(MAX - 1);
    });
  });

  describe('calculateCashAmountBreakdown', () => {
    it('EUR 20.00 for EUR 12.10: apply 12.10, return 7.90', () => {
      expect(cashCalculation.calculateCashAmountBreakdown(1210, 2000)).toEqual({
        requiredAmount: 1210,
        tenderedAmount: 2000,
        expectedAppliedAmount: 1210,
        requiredChangeAmount: 790,
      });
    });
    it('an exact tender needs no change', () => {
      expect(
        cashCalculation.calculateCashAmountBreakdown(1210, 1210),
      ).toMatchObject({
        expectedAppliedAmount: 1210,
        requiredChangeAmount: 0,
      });
    });
    it('returns a frozen breakdown', () => {
      const breakdown = cashCalculation.calculateCashAmountBreakdown(
        1210,
        2000,
      );
      expect(Object.isFrozen(breakdown)).toBe(true);
      expect(() => {
        (breakdown as { requiredChangeAmount: number }).requiredChangeAmount =
          0;
      }).toThrow(TypeError);
    });
    it('rejects an insufficient tender', () => {
      expect(() =>
        cashCalculation.calculateCashAmountBreakdown(1210, 1000),
      ).toThrow(errorWith(PaymentAmountErrorCode.INSUFFICIENT_PAYMENT_AMOUNT));
    });
    it('is deterministic', () => {
      expect(cashCalculation.calculateCashAmountBreakdown(1210, 5000)).toEqual(
        cashCalculation.calculateCashAmountBreakdown(1210, 5000),
      );
    });
  });
});
