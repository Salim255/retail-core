import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { PaymentStateInvariantsServiceImpl } from '../../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from '../../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { PaymentLifecycleErrorCode } from '../../types/payment-lifecycle-error-code.enum.js';
import { PaymentLifecycleInvariantsServiceImpl } from '../payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleTransitionServiceImpl } from '../payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from '../payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';
import { PaymentLifecycleUncertaintyServiceImpl } from '../payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.implementation.service.js';

describe('PaymentLifecycleUncertaintyServiceImpl', () => {
  // Payment Amount Validator
  const amountInvariants = new PaymentAmountInvariantsServiceImpl();
  const amountValidation = new PaymentAmountValidationServiceImpl(
    amountInvariants,
  );
  const paymentAmountValidator = new PaymentAmountValidatorServiceImpl(
    amountValidation,
    new PaymentAmountSufficiencyServiceImpl(amountInvariants, amountValidation),
    new PaymentAmountCashCalculationServiceImpl(
      amountInvariants,
      amountValidation,
    ),
    new PaymentAmountCardValidationServiceImpl(
      amountInvariants,
      amountValidation,
    ),
    new PaymentAmountConsistencyServiceImpl(amountInvariants, amountValidation),
  );
  // Payment State
  const paymentStateInvariants = new PaymentStateInvariantsServiceImpl(
    paymentAmountValidator,
  );
  const paymentState = new PaymentStateServiceImpl(
    paymentStateInvariants,
    new PaymentStateCreationServiceImpl(paymentStateInvariants),
    new PaymentStateIdentityServiceImpl(paymentStateInvariants),
  );
  // Payment Lifecycle Manager
  const invariants = new PaymentLifecycleInvariantsServiceImpl(
    paymentState,
    paymentAmountValidator,
  );
  const transition = new PaymentLifecycleTransitionServiceImpl(
    invariants,
    new PaymentStateTransitionServiceImpl(paymentStateInvariants),
  );
  const resultValidation = new PaymentLifecycleResultValidationServiceImpl(
    invariants,
  );
  const uncertainty = new PaymentLifecycleUncertaintyServiceImpl(
    transition,
    resultValidation,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });

  const STATUSES: readonly PaymentStatus[] = [
    'PENDING',
    'PROCESSING',
    'UNCERTAIN',
    'SUCCEEDED',
    'FAILED',
    'CANCELLED',
  ];

  /** PAY-001 of SAL-001 / CHK-001, EUR 12.10; a SUCCEEDED one is fully paid. */
  const paymentWith = (
    status: PaymentStatus,
    method: PaymentMethod = 'CASH',
    changes: Partial<PaymentState> = {},
  ): PaymentState => {
    const paid = status === 'SUCCEEDED' ? 1210 : 0;
    return Object.freeze({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method,
      currency: 'EUR',
      requiredAmount: 1210,
      receivedAmount: paid,
      appliedAmount: paid,
      changeAmount: 0,
      status,
      ...changes,
    });
  };
  const resultFor = (
    method: PaymentMethod,
    changes: Partial<PaymentMethodResult>,
  ): PaymentMethodResult =>
    Object.freeze({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method,
      currency: 'EUR',
      requiredAmount: 1210,
      outcome: 'SUCCEEDED' as const,
      receivedAmount: 0,
      appliedAmount: 0,
      changeAmount: 0,
      reason: null,
      ...changes,
    });
  const failedResult = (
    method: PaymentMethod = 'CASH',
    changes: Partial<PaymentMethodResult> = {},
  ) =>
    resultFor(method, {
      outcome: 'FAILED',
      reason: 'CARD_DECLINED',
      ...changes,
    });
  const uncertainResult = (
    method: PaymentMethod = 'CASH',
    changes: Partial<PaymentMethodResult> = {},
  ) =>
    resultFor(method, {
      outcome: 'UNCERTAIN',
      reason: 'PAYMENT_RESPONSE_TIMEOUT',
      ...changes,
    });

  it.each(STATUSES)('from %s: accepted only from PROCESSING', (status) => {
    const run = () =>
      uncertainty.markPaymentUncertain(paymentWith(status), {
        paymentId: 'PAY-001',
        result: uncertainResult(),
      });
    if (['PROCESSING'].includes(status)) expect(run).not.toThrow();
    else
      expect(run).toThrow(
        errorWith(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED),
      );
  });

  const mark = (
    result: PaymentMethodResult,
    payment: PaymentState = paymentWith('PROCESSING', result.method),
  ) =>
    uncertainty.markPaymentUncertain(payment, { paymentId: 'PAY-001', result });

  it('a lost terminal response: UNCERTAIN with zero normalized amounts', () => {
    expect(mark(uncertainResult('CARD'))).toEqual({
      ...paymentWith('PROCESSING', 'CARD'),
      status: 'UNCERTAIN',
    });
  });
  it('an outcome that stays unresolved leaves the payment UNCERTAIN', () => {
    const uncertain = mark(uncertainResult('CARD'));
    expect(() =>
      uncertainty.markPaymentUncertain(uncertain, {
        paymentId: 'PAY-001',
        result: uncertainResult('CARD'),
      }),
    ).toThrow(
      errorWith(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED),
    );
    expect(uncertain.status).toBe('UNCERTAIN');
  });
  it('rejects inconsistent normalized amounts', () => {
    expect(() =>
      mark(
        uncertainResult('CASH', {
          receivedAmount: 2000,
          appliedAmount: 1210,
          changeAmount: 790,
        }),
      ),
    ).toThrow(
      errorWith(PaymentLifecycleErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED),
    );
  });
  it('rejects a result without an uncertainty reason or with another outcome', () => {
    expect(() => mark(uncertainResult('CARD', { reason: null }))).toThrow(
      errorWith(PaymentLifecycleErrorCode.MISSING_RESULT_REASON),
    );
    expect(() => mark(failedResult('CARD'))).toThrow(
      errorWith(PaymentLifecycleErrorCode.RESULT_OUTCOME_MISMATCH),
    );
  });
  it('rejects a result for another required amount or currency', () => {
    expect(() =>
      mark(uncertainResult('CARD', { requiredAmount: 1000 })),
    ).toThrow(
      errorWith(PaymentLifecycleErrorCode.RESULT_REQUIRED_AMOUNT_MISMATCH),
    );
    expect(() => mark(uncertainResult('CARD', { currency: 'USD' }))).toThrow(
      errorWith(PaymentLifecycleErrorCode.RESULT_CURRENCY_MISMATCH),
    );
  });
});
