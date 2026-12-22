import { PaymentState } from '../types/payment-state.type.js';
import { PaymentStateErrorCode } from '../types/payment-state-error-code.enum.js';
import { PaymentStateCreationServiceImpl } from './payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from './payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateInvariantsServiceImpl } from './payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from './payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentStateServiceImpl } from './payment-state.implementation.service.js';

describe('PaymentStateServiceImpl', () => {
  const invariants = new PaymentStateInvariantsServiceImpl();
  const paymentState = new PaymentStateServiceImpl(
    invariants,
    new PaymentStateCreationServiceImpl(invariants),
    new PaymentStateIdentityServiceImpl(invariants),
  );
  const transition = new PaymentStateTransitionServiceImpl(invariants);
  const errorWith = (code: PaymentStateErrorCode) =>
    expect.objectContaining({ code });

  it('card declined, then cash: two attempts, both preserved', () => {
    const card = paymentState.createPaymentState({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CARD',
      requiredAmount: 1210,
    });
    const declined = transition.transitionPaymentState(
      transition.transitionPaymentState(card, { status: 'PROCESSING' }),
      { status: 'FAILED' },
    );
    const cash = paymentState.createPaymentState({
      paymentId: 'PAY-002',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CASH',
      requiredAmount: 1210,
    });
    const paid = transition.transitionPaymentState(
      transition.transitionPaymentState(cash, { status: 'PROCESSING' }),
      {
        status: 'SUCCEEDED',
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
      },
    );

    expect(declined).toMatchObject({
      paymentId: 'PAY-001',
      status: 'FAILED',
      appliedAmount: 0,
    });
    expect(paid).toMatchObject({
      paymentId: 'PAY-002',
      status: 'SUCCEEDED',
      appliedAmount: 1210,
      changeAmount: 790,
    });
    expect(paymentState.getPaymentIdentity(declined)).toBe('PAY-001');
    expect(paymentState.getPaymentIdentity(paid)).toBe('PAY-002');
    expect(() => paymentState.validatePaymentState(declined)).not.toThrow();
  });

  it('a structurally valid state may still reference an unknown checkout', () => {
    const state: PaymentState = {
      paymentId: 'PAY-001',
      saleId: 'SAL-999',
      checkoutId: 'CHK-999',
      method: 'CARD',
      currency: 'EUR',
      requiredAmount: 1210,
      receivedAmount: 1210,
      appliedAmount: 1210,
      changeAmount: 0,
      status: 'SUCCEEDED',
    };
    expect(() => paymentState.validatePaymentState(state)).not.toThrow();
  });

  it('validatePaymentState rejects rather than corrects', () => {
    expect(() =>
      paymentState.validatePaymentState({
        paymentId: 'PAY-001',
        saleId: 'SAL-001',
        checkoutId: 'CHK-001',
        method: 'CASH',
        currency: 'EUR',
        requiredAmount: 1210,
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 500,
        status: 'SUCCEEDED',
      }),
    ).toThrow(errorWith(PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH));
  });
});
