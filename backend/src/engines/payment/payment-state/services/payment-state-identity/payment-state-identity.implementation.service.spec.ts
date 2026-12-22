import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { PaymentState } from '../../types/payment-state.type.js';
import { PaymentStateErrorCode } from '../../types/payment-state-error-code.enum.js';
import { PaymentStateInvariantsServiceImpl } from '../payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from './payment-state-identity.implementation.service.js';

describe('PaymentStateIdentityServiceImpl', () => {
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
  const identity = new PaymentStateIdentityServiceImpl(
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

  it('returns the payment id', () => {
    expect(identity.getPaymentIdentity(pending)).toBe('PAY-001');
    expect(identity.getPaymentIdentity(cardSucceeded)).toBe('PAY-002');
  });

  it('is opaque and case-sensitive', () => {
    expect(
      identity.getPaymentIdentity({ ...pending, paymentId: 'pay-001' }),
    ).toBe('pay-001');
  });

  it('rejects an invalid state', () => {
    expect(() =>
      identity.getPaymentIdentity({ ...cashSucceeded, changeAmount: 500 }),
    ).toThrow(errorWith(PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH));
  });

  it('failed payments keep their identity and requirement', () => {
    expect(identity.getPaymentIdentity(cardFailed)).toBe('PAY-003');
    expect(cardFailed.requiredAmount).toBe(1210);
  });
});
