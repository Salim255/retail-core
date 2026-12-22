import { PaymentAmountErrorCode } from '../../types/payment-amount-error-code.enum.js';
import { PaymentAmountConsistencyInput } from '../../types/payment-amount-consistency-input.type.js';
import { PaymentAmountInvariantsServiceImpl } from '../payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../payment-amount-consistency/payment-amount-consistency.implementation.service.js';

describe('PaymentAmountConsistencyServiceImpl', () => {
  const invariants = new PaymentAmountInvariantsServiceImpl();
  const validation = new PaymentAmountValidationServiceImpl(invariants);
  const consistency = new PaymentAmountConsistencyServiceImpl(
    invariants,
    validation,
  );

  const errorWith = (code: PaymentAmountErrorCode) =>
    expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;
  const MAX = Number.MAX_SAFE_INTEGER;

  /** A successful EUR 12.10 cash payment of 20.00 with 7.90 change. */
  const snapshot = (
    changes: Partial<PaymentAmountConsistencyInput> = {},
  ): PaymentAmountConsistencyInput =>
    Object.freeze({
      method: 'CASH' as const,
      status: 'SUCCEEDED' as const,
      requiredAmount: 1210,
      receivedAmount: 2000,
      appliedAmount: 1210,
      changeAmount: 790,
      ...changes,
    });

  const check =
    (changes: Partial<PaymentAmountConsistencyInput> = {}) =>
    () =>
      consistency.validatePaymentAmountConsistency(snapshot(changes));
  const nothing = { receivedAmount: 0, appliedAmount: 0, changeAmount: 0 };

  describe('accepted', () => {
    it('a correct cash breakdown', () => {
      expect(check()).not.toThrow();
    });
    it('an exact cash payment', () => {
      expect(check({ receivedAmount: 1210, changeAmount: 0 })).not.toThrow();
    });
    it('a correct card breakdown', () => {
      expect(
        check({ method: 'CARD', receivedAmount: 1210, changeAmount: 0 }),
      ).not.toThrow();
    });
    it.each([
      'PENDING',
      'PROCESSING',
      'UNCERTAIN',
      'FAILED',
      'CANCELLED',
    ] as const)('a %s payment with zero normalized amounts', (status) => {
      expect(check({ status, ...nothing })).not.toThrow();
    });
  });

  describe('rejected', () => {
    it.each([
      [
        'incorrect change',
        { changeAmount: 500 },
        PaymentAmountErrorCode.INCONSISTENT_PAYMENT_AMOUNTS,
      ],
      [
        'an applied amount above required',
        { appliedAmount: 1500, changeAmount: 500 },
        PaymentAmountErrorCode.EXCESSIVE_APPLIED_AMOUNT,
      ],
      [
        'a successful partial payment',
        { receivedAmount: 1000, appliedAmount: 1000, changeAmount: 0 },
        PaymentAmountErrorCode.INCOMPLETE_PAYMENT_AMOUNT,
      ],
      [
        'a card payment with change',
        { method: 'CARD' as const },
        PaymentAmountErrorCode.CARD_CHANGE_NOT_ALLOWED,
      ],
      [
        'a failed payment with money applied',
        {
          status: 'FAILED' as const,
          receivedAmount: 1210,
          appliedAmount: 1210,
          changeAmount: 0,
        },
        PaymentAmountErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED,
      ],
      [
        'an uncertain payment with money received',
        {
          status: 'UNCERTAIN' as const,
          receivedAmount: 2000,
          appliedAmount: 1210,
        },
        PaymentAmountErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED,
      ],
      [
        'a pending payment with change',
        { status: 'PENDING' as const, receivedAmount: 790, appliedAmount: 0 },
        PaymentAmountErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED,
      ],
      [
        'an unknown method',
        { method: bad<'CASH'>('VOUCHER') },
        PaymentAmountErrorCode.INVALID_PAYMENT_METHOD,
      ],
      [
        'an unknown status',
        { status: bad<'SUCCEEDED'>('PAID') },
        PaymentAmountErrorCode.INVALID_PAYMENT_STATUS,
      ],
      [
        'a zero required amount',
        { requiredAmount: 0 },
        PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT,
      ],
      [
        'a fractional received amount',
        { receivedAmount: 2000.5 },
        PaymentAmountErrorCode.FRACTIONAL_AMOUNT,
      ],
      [
        'a negative change',
        { changeAmount: -790 },
        PaymentAmountErrorCode.NEGATIVE_AMOUNT,
      ],
      [
        'a string applied amount',
        { appliedAmount: bad<number>('1210') },
        PaymentAmountErrorCode.NON_NUMERIC_AMOUNT,
      ],
    ] as const)('%s', (_label, changes, code) => {
      expect(check(changes)).toThrow(errorWith(code));
    });

    it('arithmetic overflow', () => {
      expect(
        check({
          requiredAmount: MAX,
          appliedAmount: MAX,
          changeAmount: 1,
          receivedAmount: MAX,
        }),
      ).toThrow(errorWith(PaymentAmountErrorCode.MONETARY_OVERFLOW));
    });

    it('a missing snapshot', () => {
      expect(() =>
        consistency.validatePaymentAmountConsistency(bad(null)),
      ).toThrow(errorWith(PaymentAmountErrorCode.INVALID_CONSISTENCY_INPUT));
    });
  });

  it('leaves the snapshot untouched', () => {
    const input = snapshot();
    consistency.validatePaymentAmountConsistency(input);
    expect(input).toEqual(snapshot());
  });
});
