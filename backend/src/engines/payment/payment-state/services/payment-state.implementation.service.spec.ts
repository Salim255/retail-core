import { PaymentAmountInvariantsServiceImpl } from '../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { PaymentState } from '../types/payment-state.type.js';
import { PaymentStateErrorCode } from '../types/payment-state-error-code.enum.js';
import { PaymentStateCreationServiceImpl } from './payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from './payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateInvariantsServiceImpl } from './payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from './payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentStateServiceImpl } from './payment-state.implementation.service.js';

describe('PaymentStateServiceImpl', () => {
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
