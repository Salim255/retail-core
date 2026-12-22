import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { PaymentState } from '../../types/payment-state.type.js';
import { PaymentStateErrorCode } from '../../types/payment-state-error-code.enum.js';
import { PaymentStatus } from '../../types/payment-status.type.js';
import { PaymentStateInvariantsServiceImpl } from './payment-state-invariants.implementation.service.js';

describe('PaymentStateInvariantsServiceImpl', () => {
  // Payment Amount Validator
  const paymentAmountInvariants = new PaymentAmountInvariantsServiceImpl();
  const paymentAmountValidation = new PaymentAmountValidationServiceImpl(
    paymentAmountInvariants,
  );
  const paymentAmountValidator = new PaymentAmountValidatorServiceImpl(
    paymentAmountValidation,
    new PaymentAmountSufficiencyServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
    new PaymentAmountCashCalculationServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
    new PaymentAmountCardValidationServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
    new PaymentAmountConsistencyServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
  );
  const invariants = new PaymentStateInvariantsServiceImpl(
    paymentAmountValidator,
  );

  /** PAY-001 for SAL-001 / CHK-001: EUR 12.10, cash, PENDING. */
  const pending: PaymentState = Object.freeze({
    paymentId: 'PAY-001',
    saleId: 'SAL-001',
    checkoutId: 'CHK-001',
    method: 'CASH',
    currency: 'EUR',
    requiredAmount: 1210,
    receivedAmount: 0,
    appliedAmount: 0,
    changeAmount: 0,
    status: 'PENDING',
  });
  /** EUR 20.00 received for 12.10: 7.90 back. */
  const cashSucceeded: PaymentState = Object.freeze({
    ...pending,
    receivedAmount: 2000,
    appliedAmount: 1210,
    changeAmount: 790,
    status: 'SUCCEEDED',
  });
  const cardSucceeded: PaymentState = Object.freeze({
    ...pending,
    paymentId: 'PAY-002',
    saleId: 'SAL-002',
    checkoutId: 'CHK-002',
    method: 'CARD',
    receivedAmount: 1210,
    appliedAmount: 1210,
    changeAmount: 0,
    status: 'SUCCEEDED',
  });
  const cardFailed: PaymentState = Object.freeze({
    ...pending,
    paymentId: 'PAY-003',
    method: 'CARD',
    status: 'FAILED',
  });
  const errorWith = (code: PaymentStateErrorCode) =>
    expect.objectContaining({ code });

  const check = (changes: object) => () =>
    invariants.validatePaymentState({ ...pending, ...changes } as PaymentState);

  describe('valid states', () => {
    it.each<[string, PaymentState]>([
      ['a new cash payment', pending],
      ['a new card payment', { ...pending, method: 'CARD' }],
      ['a successful cash payment with change', cashSucceeded],
      [
        'a successful cash payment with the exact amount',
        { ...cashSucceeded, receivedAmount: 1210, changeAmount: 0 },
      ],
      ['a successful card payment', cardSucceeded],
      ['a failed card payment', cardFailed],
    ])('accepts %s', (_label, state) => {
      expect(() => invariants.validatePaymentState(state)).not.toThrow();
    });

    it.each<PaymentStatus>([
      'PENDING',
      'PROCESSING',
      'UNCERTAIN',
      'FAILED',
      'CANCELLED',
    ])('accepts a %s payment with no confirmed amount', (status) => {
      expect(check({ status })).not.toThrow();
    });
  });

  describe('identity', () => {
    it.each([null, undefined, 'PAY-001'])(
      'rejects %p as a payment state',
      (value) => {
        expect(() => invariants.validatePaymentState(value as never)).toThrow(
          errorWith(PaymentStateErrorCode.INVALID_PAYMENT_STATE),
        );
      },
    );

    it.each<[string, object, PaymentStateErrorCode]>([
      [
        'PS-01 empty payment id',
        { paymentId: '' },
        PaymentStateErrorCode.INVALID_PAYMENT_ID,
      ],
      [
        'PS-01 blank payment id',
        { paymentId: '  ' },
        PaymentStateErrorCode.INVALID_PAYMENT_ID,
      ],
      [
        'PS-02 empty sale id',
        { saleId: '' },
        PaymentStateErrorCode.INVALID_SALE_ID,
      ],
      [
        'PS-03 empty checkout id',
        { checkoutId: '' },
        PaymentStateErrorCode.INVALID_CHECKOUT_ID,
      ],
      [
        'PS-06 unknown method',
        { method: 'CHEQUE' },
        PaymentStateErrorCode.INVALID_PAYMENT_METHOD,
      ],
      [
        'PS-06 lower-case method',
        { method: 'cash' },
        PaymentStateErrorCode.INVALID_PAYMENT_METHOD,
      ],
      [
        'PS-07 unsupported currency',
        { currency: 'USD' },
        PaymentStateErrorCode.UNSUPPORTED_CURRENCY,
      ],
      [
        'PS-07 malformed currency',
        { currency: 'eur' },
        PaymentStateErrorCode.UNSUPPORTED_CURRENCY,
      ],
      [
        'PS-16 unknown status',
        { status: 'PAID' },
        PaymentStateErrorCode.INVALID_PAYMENT_STATUS,
      ],
    ])('rejects %s', (_label, changes, code) => {
      expect(check(changes)).toThrow(errorWith(code));
    });
  });

  describe('monetary', () => {
    it.each<[string, unknown]>([
      ['zero', 0],
      ['negative', -1210],
      ['a fractional cent', 12.1],
      ['an unsafe integer', Number.MAX_SAFE_INTEGER + 1],
      ['NaN', Number.NaN],
      ['Infinity', Number.POSITIVE_INFINITY],
      ['a string', '1210'],
    ])('PS-08 rejects a required amount of %s', (_label, requiredAmount) => {
      expect(check({ requiredAmount })).toThrow(
        errorWith(PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT),
      );
    });

    it.each<[string, unknown]>([
      ['negative', -1],
      ['a fractional cent', 0.5],
      ['an unsafe integer', Number.MAX_SAFE_INTEGER + 1],
      ['NaN', Number.NaN],
      ['-Infinity', Number.NEGATIVE_INFINITY],
    ])('PS-10..12 rejects an amount of %s', (_label, amount) => {
      expect(check({ receivedAmount: amount })).toThrow(
        errorWith(PaymentStateErrorCode.INVALID_RECEIVED_AMOUNT),
      );
      expect(check({ appliedAmount: amount })).toThrow(
        errorWith(PaymentStateErrorCode.INVALID_APPLIED_AMOUNT),
      );
      expect(check({ changeAmount: amount })).toThrow(
        errorWith(PaymentStateErrorCode.INVALID_CHANGE_AMOUNT),
      );
    });

    it('PS-13 rejects applying more than required', () => {
      expect(
        check({ ...cashSucceeded, appliedAmount: 1300, changeAmount: 700 }),
      ).toThrow(errorWith(PaymentStateErrorCode.APPLIED_EXCEEDS_REQUIRED));
    });

    it('PS-14 rejects incorrect change: 2000 != 1210 + 500', () => {
      expect(check({ ...cashSucceeded, changeAmount: 500 })).toThrow(
        errorWith(PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH),
      );
    });

    it('PS-15 rejects a card payment with change', () => {
      expect(check({ ...cashSucceeded, method: 'CARD' })).toThrow(
        errorWith(PaymentStateErrorCode.CARD_CHANGE_NOT_ALLOWED),
      );
    });
  });

  describe('status', () => {
    it('PS-17 rejects a successful payment with insufficient applied amount', () => {
      expect(
        check({
          ...cashSucceeded,
          receivedAmount: 1000,
          appliedAmount: 1000,
          changeAmount: 0,
        }),
      ).toThrow(errorWith(PaymentStateErrorCode.REQUIRED_AMOUNT_NOT_SATISFIED));
    });

    it('PS-17 rejects a successful payment with nothing confirmed', () => {
      expect(check({ status: 'SUCCEEDED' })).toThrow(
        errorWith(PaymentStateErrorCode.REQUIRED_AMOUNT_NOT_SATISFIED),
      );
    });

    it('PS-18 rejects a successful card payment of less than required', () => {
      expect(
        check({ ...cardSucceeded, receivedAmount: 1000, appliedAmount: 1000 }),
      ).toThrow(errorWith(PaymentStateErrorCode.CARD_AMOUNT_MISMATCH));
    });

    it.each<PaymentStatus>([
      'PENDING',
      'PROCESSING',
      'UNCERTAIN',
      'FAILED',
      'CANCELLED',
    ])('PS-19 rejects a %s payment with confirmed amounts', (status) => {
      expect(check({ ...cashSucceeded, status })).toThrow(
        errorWith(PaymentStateErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED),
      );
    });

    it('PS-19 rejects a failed payment with a positive applied amount', () => {
      expect(
        check({ ...cardFailed, receivedAmount: 1210, appliedAmount: 1210 }),
      ).toThrow(
        errorWith(PaymentStateErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED),
      );
    });

    it('rejects a successful payment downgraded to FAILED without clearing amounts', () => {
      expect(check({ ...cashSucceeded, status: 'FAILED' })).toThrow(
        errorWith(PaymentStateErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED),
      );
    });
  });

  describe('check order', () => {
    it('identity before amounts', () => {
      expect(check({ paymentId: '', requiredAmount: 0 })).toThrow(
        errorWith(PaymentStateErrorCode.INVALID_PAYMENT_ID),
      );
    });

    it('amounts before status consistency', () => {
      expect(
        check({ ...cashSucceeded, changeAmount: 500, status: 'FAILED' }),
      ).toThrow(errorWith(PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH));
    });
  });
});
