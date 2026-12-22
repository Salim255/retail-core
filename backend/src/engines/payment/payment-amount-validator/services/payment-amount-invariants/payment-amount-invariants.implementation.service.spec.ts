import { PaymentAmountErrorCode } from '../../types/payment-amount-error-code.enum.js';
import { PaymentAmountConsistencyInput } from '../../types/payment-amount-consistency-input.type.js';
import { CardAmountValidationInput } from '../../types/card-amount-validation-input.type.js';
import { PaymentAmountInvariantsServiceImpl } from '../payment-amount-invariants/payment-amount-invariants.implementation.service.js';

describe('PaymentAmountInvariantsServiceImpl', () => {
  const invariants = new PaymentAmountInvariantsServiceImpl();

  const errorWith = (code: PaymentAmountErrorCode) =>
    expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;
  const MAX = Number.MAX_SAFE_INTEGER;

  /** EUR 12.10 card charge against a EUR 12.10 obligation. */
  const card = (
    changes: Partial<CardAmountValidationInput> = {},
  ): CardAmountValidationInput =>
    Object.freeze({
      requiredAmount: 1210,
      requiredCurrency: 'EUR',
      chargedAmount: 1210,
      chargedCurrency: 'EUR',
      ...changes,
    });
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

  describe('monetary amounts', () => {
    it('MAV-01 / MAV-05 rejects non-numbers, NaN and infinities without coercion', () => {
      for (const value of ['1210', null, Number.NaN, Infinity, -Infinity]) {
        expect(() => invariants.validateAmountIsNumber(bad(value))).toThrow(
          errorWith(PaymentAmountErrorCode.NON_NUMERIC_AMOUNT),
        );
      }
      expect(() => invariants.validateAmountIsNumber(1210)).not.toThrow();
    });
    it('MAV-04 rejects fractional cents', () => {
      expect(() => invariants.validateAmountIsWholeCents(12.1)).toThrow(
        errorWith(PaymentAmountErrorCode.FRACTIONAL_AMOUNT),
      );
      expect(() => invariants.validateAmountIsWholeCents(1210)).not.toThrow();
    });
    it('MAV-02 rejects integers outside the safe range', () => {
      expect(() => invariants.validateAmountIsSafe(MAX + 1)).toThrow(
        errorWith(PaymentAmountErrorCode.UNSAFE_AMOUNT),
      );
      expect(() => invariants.validateAmountIsSafe(MAX)).not.toThrow();
    });
    it('MAV-03 rejects negative amounts and accepts zero', () => {
      expect(() => invariants.validateAmountIsNotNegative(-1)).toThrow(
        errorWith(PaymentAmountErrorCode.NEGATIVE_AMOUNT),
      );
      expect(() => invariants.validateAmountIsNotNegative(0)).not.toThrow();
    });
    it('MAV-06 rejects a zero required amount', () => {
      expect(() => invariants.validateRequiredAmountIsPositive(0)).toThrow(
        errorWith(PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT),
      );
      expect(() =>
        invariants.validateRequiredAmountIsPositive(1),
      ).not.toThrow();
    });
    it.each(['USD', 'eur', '', null])(
      'MAV-07 rejects the currency %s',
      (currency) => {
        expect(() =>
          invariants.validateCurrencyIsSupported(bad(currency)),
        ).toThrow(errorWith(PaymentAmountErrorCode.UNSUPPORTED_CURRENCY));
      },
    );
    it('MAV-07 accepts EUR', () => {
      expect(() => invariants.validateCurrencyIsSupported('EUR')).not.toThrow();
    });
    it('MAV-08 rejects a sum outside the safe range', () => {
      expect(() => invariants.validateSumIsSafe(MAX, 1)).toThrow(
        errorWith(PaymentAmountErrorCode.MONETARY_OVERFLOW),
      );
      expect(() => invariants.validateSumIsSafe(MAX - 1, 1)).not.toThrow();
    });
  });

  describe('sufficiency', () => {
    it('covers the required amount only from the exact amount upwards', () => {
      expect(invariants.coversRequiredAmount(1210, 1209)).toBe(false);
      expect(invariants.coversRequiredAmount(1210, 1210)).toBe(true);
      expect(invariants.coversRequiredAmount(1210, 2000)).toBe(true);
    });
    it('rejects an insufficient amount', () => {
      expect(() => invariants.validateAmountIsSufficient(1210, 1000)).toThrow(
        errorWith(PaymentAmountErrorCode.INSUFFICIENT_PAYMENT_AMOUNT),
      );
      expect(() =>
        invariants.validateAmountIsSufficient(1210, 1210),
      ).not.toThrow();
    });
  });

  describe('card amounts', () => {
    it('rejects a missing card input', () => {
      expect(() => invariants.validateCardAmountInput(bad(null))).toThrow(
        errorWith(PaymentAmountErrorCode.INVALID_CARD_AMOUNT_INPUT),
      );
    });
    it('rejects another currency or amount', () => {
      expect(() =>
        invariants.validateChargedCurrencyMatches(
          card({ chargedCurrency: 'USD' }),
        ),
      ).toThrow(errorWith(PaymentAmountErrorCode.PAYMENT_CURRENCY_MISMATCH));
      expect(() =>
        invariants.validateChargedAmountMatches(card({ chargedAmount: 1209 })),
      ).toThrow(errorWith(PaymentAmountErrorCode.PAYMENT_AMOUNT_MISMATCH));
      expect(() =>
        invariants.validateChargedCurrencyMatches(card()),
      ).not.toThrow();
      expect(() =>
        invariants.validateChargedAmountMatches(card()),
      ).not.toThrow();
    });
  });

  describe('payment amount invariants', () => {
    it('rejects a missing snapshot, unknown methods and statuses', () => {
      expect(() => invariants.validateConsistencyInput(bad(undefined))).toThrow(
        errorWith(PaymentAmountErrorCode.INVALID_CONSISTENCY_INPUT),
      );
      expect(() => invariants.validatePaymentMethod(bad('VOUCHER'))).toThrow(
        errorWith(PaymentAmountErrorCode.INVALID_PAYMENT_METHOD),
      );
      expect(() => invariants.validatePaymentStatus(bad('PAID'))).toThrow(
        errorWith(PaymentAmountErrorCode.INVALID_PAYMENT_STATUS),
      );
    });
    it('03 rejects an applied amount above the required amount', () => {
      expect(() =>
        invariants.validateAppliedDoesNotExceedRequired(
          snapshot({ appliedAmount: 1211 }),
        ),
      ).toThrow(errorWith(PaymentAmountErrorCode.EXCESSIVE_APPLIED_AMOUNT));
      expect(() =>
        invariants.validateAppliedDoesNotExceedRequired(snapshot()),
      ).not.toThrow();
    });
    it('01 rejects money that is not accounted for', () => {
      expect(() =>
        invariants.validateReceivedIsAccountedFor(
          snapshot({ changeAmount: 500 }),
        ),
      ).toThrow(errorWith(PaymentAmountErrorCode.INCONSISTENT_PAYMENT_AMOUNTS));
      expect(() =>
        invariants.validateReceivedIsAccountedFor(snapshot()),
      ).not.toThrow();
    });
    it('04 rejects card change and allows cash change', () => {
      expect(() =>
        invariants.validateCardHasNoChange(snapshot({ method: 'CARD' })),
      ).toThrow(errorWith(PaymentAmountErrorCode.CARD_CHANGE_NOT_ALLOWED));
      expect(() =>
        invariants.validateCardHasNoChange(snapshot()),
      ).not.toThrow();
    });
    it('02 rejects an incomplete success and ignores other statuses', () => {
      expect(() =>
        invariants.validateSuccessfulPaymentIsComplete(
          snapshot({ appliedAmount: 1000 }),
        ),
      ).toThrow(errorWith(PaymentAmountErrorCode.INCOMPLETE_PAYMENT_AMOUNT));
      expect(() =>
        invariants.validateSuccessfulPaymentIsComplete(
          snapshot({ status: 'FAILED', appliedAmount: 0 }),
        ),
      ).not.toThrow();
    });
    it('05 rejects confirmed money on a payment that has not succeeded', () => {
      expect(() =>
        invariants.validateUnsuccessfulPaymentHasNoAmounts(
          snapshot({ status: 'FAILED' }),
        ),
      ).toThrow(
        errorWith(PaymentAmountErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED),
      );
      expect(() =>
        invariants.validateUnsuccessfulPaymentHasNoAmounts(snapshot()),
      ).not.toThrow();
    });
  });
});
