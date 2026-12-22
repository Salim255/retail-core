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
import { PaymentStateInvariantsServiceImpl } from '../payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from './payment-state-transition.implementation.service.js';

describe('PaymentStateTransitionServiceImpl', () => {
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
  const transition = new PaymentStateTransitionServiceImpl(
    new PaymentStateInvariantsServiceImpl(paymentAmountValidator),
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

  const processing = Object.freeze({
    ...pending,
    status: 'PROCESSING' as const,
  });

  it('PROCESSING -> SUCCEEDED: EUR 20.00 received, 12.10 applied, 7.90 change', () => {
    expect(
      transition.transitionPaymentState(processing, {
        status: 'SUCCEEDED',
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
      }),
    ).toEqual(cashSucceeded);
  });

  it('changes only the given fields', () => {
    expect(
      transition.transitionPaymentState(pending, { status: 'PROCESSING' }),
    ).toEqual(processing);
  });

  it.each<PaymentStatus>(['UNCERTAIN', 'FAILED', 'CANCELLED'])(
    'moves to %s with no confirmed amount',
    (status) => {
      expect(
        transition.transitionPaymentState(processing, { status }).status,
      ).toBe(status);
    },
  );

  it('validates status and amounts together as one state', () => {
    expect(() =>
      transition.transitionPaymentState(processing, { status: 'SUCCEEDED' }),
    ).toThrow(errorWith(PaymentStateErrorCode.REQUIRED_AMOUNT_NOT_SATISFIED));
    expect(() =>
      transition.transitionPaymentState(processing, { receivedAmount: 2000 }),
    ).toThrow(errorWith(PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH));
  });

  it('rejects incorrect change rather than correcting it', () => {
    expect(() =>
      transition.transitionPaymentState(processing, {
        status: 'SUCCEEDED',
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 500,
      }),
    ).toThrow(errorWith(PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH));
  });

  describe('permanent fields', () => {
    it.each<[string, object, PaymentStateErrorCode]>([
      [
        'PS-04 payment id',
        { paymentId: 'PAY-999' },
        PaymentStateErrorCode.PAYMENT_ID_CHANGE_NOT_ALLOWED,
      ],
      [
        'PS-05 sale',
        { saleId: 'SAL-999' },
        PaymentStateErrorCode.ASSOCIATION_CHANGE_NOT_ALLOWED,
      ],
      [
        'PS-05 checkout',
        { checkoutId: 'CHK-999' },
        PaymentStateErrorCode.ASSOCIATION_CHANGE_NOT_ALLOWED,
      ],
      [
        'PS-06 method (card to cash is a new attempt)',
        { method: 'CARD' },
        PaymentStateErrorCode.METHOD_CHANGE_NOT_ALLOWED,
      ],
      [
        'PS-07 currency',
        { currency: 'USD' },
        PaymentStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED,
      ],
      [
        'PS-09 required amount',
        { requiredAmount: 1500 },
        PaymentStateErrorCode.REQUIRED_AMOUNT_CHANGE_NOT_ALLOWED,
      ],
    ])('rejects changing the %s', (_label, changes, code) => {
      expect(() =>
        transition.transitionPaymentState(processing, changes as never),
      ).toThrow(errorWith(code));
    });

    it('rejects a permanent field even with its current value', () => {
      expect(() =>
        transition.transitionPaymentState(processing, {
          paymentId: 'PAY-001',
          status: 'FAILED',
        } as never),
      ).toThrow(errorWith(PaymentStateErrorCode.PAYMENT_ID_CHANGE_NOT_ALLOWED));
    });

    it.each<[string, PaymentStateErrorCode]>([
      ['status', PaymentStateErrorCode.INVALID_PAYMENT_STATUS],
      ['receivedAmount', PaymentStateErrorCode.INVALID_RECEIVED_AMOUNT],
      ['appliedAmount', PaymentStateErrorCode.INVALID_APPLIED_AMOUNT],
      ['changeAmount', PaymentStateErrorCode.INVALID_CHANGE_AMOUNT],
    ])('rejects an explicit null %s instead of ignoring it', (field, code) => {
      expect(() =>
        transition.transitionPaymentState(processing, {
          [field]: null,
        } as never),
      ).toThrow(errorWith(code));
    });

    it('treats an undefined field as omitted', () => {
      expect(
        transition.transitionPaymentState(processing, { status: undefined }),
      ).toEqual(processing);
    });

    it('rejects an unknown field', () => {
      expect(() =>
        transition.transitionPaymentState(processing, { notes: 'x' } as never),
      ).toThrow(errorWith(PaymentStateErrorCode.INVALID_PAYMENT_CHANGES));
    });
  });

  describe('PS-20 terminal payments', () => {
    it.each<[string, PaymentState]>([
      ['SUCCEEDED (cash)', cashSucceeded],
      ['SUCCEEDED (card)', cardSucceeded],
      ['FAILED', cardFailed],
      ['CANCELLED', { ...pending, status: 'CANCELLED' }],
    ])('rejects modifying a %s payment', (_label, terminal) => {
      expect(() =>
        transition.transitionPaymentState(terminal, { status: 'PROCESSING' }),
      ).toThrow(
        errorWith(PaymentStateErrorCode.TERMINAL_PAYMENT_CHANGE_NOT_ALLOWED),
      );
    });

    it('rejects changing the amounts of a succeeded payment', () => {
      expect(() =>
        transition.transitionPaymentState(cashSucceeded, {
          receivedAmount: 5000,
          changeAmount: 3790,
        }),
      ).toThrow(
        errorWith(PaymentStateErrorCode.TERMINAL_PAYMENT_CHANGE_NOT_ALLOWED),
      );
    });

    it('accepts restating a terminal payment unchanged', () => {
      expect(
        transition.transitionPaymentState(cardFailed, { status: 'FAILED' }),
      ).toEqual(cardFailed);
    });
  });

  it('the transition policy itself is left to the Payment Lifecycle Manager', () => {
    expect(
      transition.transitionPaymentState(pending, { status: 'UNCERTAIN' })
        .status,
    ).toBe('UNCERTAIN');
  });

  it('returns a new frozen state and leaves the inputs untouched', () => {
    const changes = { status: 'PROCESSING' as const };
    const next = transition.transitionPaymentState(pending, changes);
    expect(next).not.toBe(pending);
    expect(Object.isFrozen(next)).toBe(true);
    expect(() => {
      (next as { status: PaymentStatus }).status = 'SUCCEEDED';
    }).toThrow(TypeError);
    expect(pending.status).toBe('PENDING');
    expect(changes).toEqual({ status: 'PROCESSING' });
  });

  describe('check order', () => {
    it('validates the current state first', () => {
      expect(() =>
        transition.transitionPaymentState(
          { ...pending, paymentId: '' },
          null as never,
        ),
      ).toThrow(errorWith(PaymentStateErrorCode.INVALID_PAYMENT_ID));
    });

    it('then requires a changes object', () => {
      expect(() =>
        transition.transitionPaymentState(pending, null as never),
      ).toThrow(errorWith(PaymentStateErrorCode.INVALID_PAYMENT_CHANGES));
    });

    it('permanent fields before the terminal rule', () => {
      expect(() =>
        transition.transitionPaymentState(cardFailed, {
          method: 'CASH',
        } as never),
      ).toThrow(errorWith(PaymentStateErrorCode.METHOD_CHANGE_NOT_ALLOWED));
    });
  });
});
