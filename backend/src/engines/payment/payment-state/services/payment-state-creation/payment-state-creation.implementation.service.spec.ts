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
import { PaymentStateCreationServiceImpl } from './payment-state-creation.implementation.service.js';

describe('PaymentStateCreationServiceImpl', () => {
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
  const creation = new PaymentStateCreationServiceImpl(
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

  const input = {
    paymentId: 'PAY-001',
    saleId: 'SAL-001',
    checkoutId: 'CHK-001',
    method: 'CASH' as const,
    requiredAmount: 1210,
  };

  it('creates PAY-001 PENDING in EUR with no confirmed amount', () => {
    expect(creation.createPaymentState(input)).toEqual(pending);
  });

  it('creates a card payment', () => {
    expect(
      creation.createPaymentState({ ...input, method: 'CARD' }).method,
    ).toBe('CARD');
  });

  it('cannot create a payment already SUCCEEDED or with confirmed amounts', () => {
    const state = creation.createPaymentState({
      ...input,
      status: 'SUCCEEDED',
      receivedAmount: 1210,
      appliedAmount: 1210,
      currency: 'USD',
    } as never);
    expect(state).toEqual(pending);
  });

  it('returns a frozen state: direct mutation is prevented', () => {
    const state = creation.createPaymentState(input);
    expect(Object.isFrozen(state)).toBe(true);
    expect(() => {
      (state as { status: PaymentStatus }).status = 'SUCCEEDED';
    }).toThrow(TypeError);
  });

  it.each<[string, object, PaymentStateErrorCode]>([
    [
      'an empty payment id',
      { paymentId: '' },
      PaymentStateErrorCode.INVALID_PAYMENT_ID,
    ],
    ['an empty sale id', { saleId: '' }, PaymentStateErrorCode.INVALID_SALE_ID],
    [
      'an empty checkout id',
      { checkoutId: ' ' },
      PaymentStateErrorCode.INVALID_CHECKOUT_ID,
    ],
    [
      'an unknown method',
      { method: 'BITCOIN' },
      PaymentStateErrorCode.INVALID_PAYMENT_METHOD,
    ],
    [
      'a zero amount (free purchases need no payment)',
      { requiredAmount: 0 },
      PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT,
    ],
    [
      'a negative amount',
      { requiredAmount: -5 },
      PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT,
    ],
    [
      'an amount in major units',
      { requiredAmount: 12.1 },
      PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT,
    ],
  ])('rejects %s', (_label, changes, code) => {
    expect(() =>
      creation.createPaymentState({ ...input, ...changes } as never),
    ).toThrow(errorWith(code));
  });

  it('rejects a missing input', () => {
    expect(() => creation.createPaymentState(null as never)).toThrow(
      errorWith(PaymentStateErrorCode.INVALID_PAYMENT_STATE),
    );
  });

  it('leaves the input untouched', () => {
    const source = { ...input };
    creation.createPaymentState(source);
    expect(source).toEqual(input);
  });

  it('fixtures are valid states', () => {
    for (const state of [cashSucceeded, cardSucceeded, cardFailed]) {
      expect(() =>
        new PaymentStateInvariantsServiceImpl(
          paymentAmountValidator,
        ).validatePaymentState(state),
      ).not.toThrow();
    }
  });
});
