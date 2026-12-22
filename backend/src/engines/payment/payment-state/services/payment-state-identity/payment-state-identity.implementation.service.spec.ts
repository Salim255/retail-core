import { PaymentState } from '../../types/payment-state.type.js';
import { PaymentStateErrorCode } from '../../types/payment-state-error-code.enum.js';
import { PaymentStateInvariantsServiceImpl } from '../payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from './payment-state-identity.implementation.service.js';

describe('PaymentStateIdentityServiceImpl', () => {
  const identity = new PaymentStateIdentityServiceImpl(
    new PaymentStateInvariantsServiceImpl(),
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
