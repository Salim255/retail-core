import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentMethod } from '../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import { PaymentMethodResult } from '../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentAmountInvariantsServiceImpl } from '../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { PaymentStateInvariantsServiceImpl } from '../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from '../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentStateServiceImpl } from '../../payment-state/services/payment-state.implementation.service.js';
import { PaymentLifecycleErrorCode } from '../types/payment-lifecycle-error-code.enum.js';
import { PaymentLifecycleInvariantsServiceImpl } from './payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleTransitionServiceImpl } from './payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from './payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';
import { PaymentLifecycleProcessingStartServiceImpl } from './payment-lifecycle-processing-start/payment-lifecycle-processing-start.implementation.service.js';
import { PaymentLifecycleSuccessServiceImpl } from './payment-lifecycle-success/payment-lifecycle-success.implementation.service.js';
import { PaymentLifecycleFailureServiceImpl } from './payment-lifecycle-failure/payment-lifecycle-failure.implementation.service.js';
import { PaymentLifecycleUncertaintyServiceImpl } from './payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.implementation.service.js';
import { PaymentLifecycleCancellationServiceImpl } from './payment-lifecycle-cancellation/payment-lifecycle-cancellation.implementation.service.js';
import { PaymentLifecycleEligibilityServiceImpl } from './payment-lifecycle-eligibility/payment-lifecycle-eligibility.implementation.service.js';
import { PaymentLifecycleManagerServiceImpl } from './payment-lifecycle-manager.implementation.service.js';

describe('PaymentLifecycleManagerServiceImpl', () => {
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
  const processingStart = new PaymentLifecycleProcessingStartServiceImpl(
    transition,
  );
  const success = new PaymentLifecycleSuccessServiceImpl(
    transition,
    resultValidation,
  );
  const failure = new PaymentLifecycleFailureServiceImpl(
    transition,
    resultValidation,
  );
  const uncertainty = new PaymentLifecycleUncertaintyServiceImpl(
    transition,
    resultValidation,
  );
  const cancellation = new PaymentLifecycleCancellationServiceImpl(transition);
  const eligibility = new PaymentLifecycleEligibilityServiceImpl(invariants);

  const errorWith = (code: string) => expect.objectContaining({ code });

  const STATUSES: readonly PaymentStatus[] = [
    'PENDING',
    'PROCESSING',
    'UNCERTAIN',
    'SUCCEEDED',
    'FAILED',
    'CANCELLED',
  ];
  /** The seven permitted transitions. */
  const PERMITTED: readonly string[] = [
    'PENDING->PROCESSING',
    'PENDING->CANCELLED',
    'PROCESSING->SUCCEEDED',
    'PROCESSING->FAILED',
    'PROCESSING->UNCERTAIN',
    'UNCERTAIN->SUCCEEDED',
    'UNCERTAIN->FAILED',
  ];
  /** All 36 source -> target combinations, with whether each is permitted. */
  const MATRIX = STATUSES.flatMap((from) =>
    STATUSES.map(
      (to) => [from, to, PERMITTED.includes(`${from}->${to}`)] as const,
    ),
  );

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
  /** Cash: 20.00 received, 12.10 applied, 7.90 returned. Card: exactly 12.10. */
  const succeededResult = (
    method: PaymentMethod = 'CASH',
    changes: Partial<PaymentMethodResult> = {},
  ) =>
    resultFor(method, {
      receivedAmount: method === 'CASH' ? 2000 : 1210,
      appliedAmount: 1210,
      changeAmount: method === 'CASH' ? 790 : 0,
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

  const lifecycle = new PaymentLifecycleManagerServiceImpl(
    processingStart,
    success,
    failure,
    uncertainty,
    cancellation,
    eligibility,
  );

  /** The operation that moves a payment to each status (PENDING has none). */
  const moveTo = (
    payment: PaymentState,
    target: PaymentStatus,
  ): PaymentState => {
    const paymentId = payment.paymentId;
    switch (target) {
      case 'PROCESSING':
        return lifecycle.startPaymentProcessing(payment, { paymentId });
      case 'SUCCEEDED':
        return lifecycle.markPaymentSucceeded(payment, {
          paymentId,
          result: succeededResult(),
        });
      case 'FAILED':
        return lifecycle.markPaymentFailed(payment, {
          paymentId,
          result: failedResult(),
        });
      case 'UNCERTAIN':
        return lifecycle.markPaymentUncertain(payment, {
          paymentId,
          result: uncertainResult(),
        });
      case 'CANCELLED':
        return lifecycle.cancelPayment(payment, { paymentId });
      default:
        throw new Error('no operation moves a payment back to PENDING');
    }
  };

  it.each(MATRIX.filter(([, to]) => to !== 'PENDING'))(
    'operation %s -> %s succeeds only when permitted (%s)',
    (from, to, permitted) => {
      const run = () => moveTo(paymentWith(from), to);
      if (permitted) expect(run().status).toBe(to);
      else
        expect(run).toThrow(
          errorWith(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED),
        );
    },
  );

  it('no payment can ever return to PENDING', () => {
    for (const status of STATUSES) {
      expect(lifecycle.canTransitionTo(paymentWith(status), 'PENDING')).toBe(
        false,
      );
    }
  });

  it('card lost, resolved as failed; then cash succeeds: both attempts preserved', () => {
    const card = paymentWith('PENDING', 'CARD');
    const cardProcessing = lifecycle.startPaymentProcessing(card, {
      paymentId: 'PAY-001',
    });
    const cardUncertain = lifecycle.markPaymentUncertain(cardProcessing, {
      paymentId: 'PAY-001',
      result: uncertainResult('CARD'),
    });
    expect(lifecycle.isUnresolvedPayment(cardUncertain)).toBe(true);
    expect(lifecycle.canTransitionTo(cardUncertain, 'CANCELLED')).toBe(false);
    const cardFailed = lifecycle.markPaymentFailed(cardUncertain, {
      paymentId: 'PAY-001',
      result: failedResult('CARD', { reason: 'NO_FUNDS_COLLECTED' }),
    });

    const cash = paymentWith('PENDING', 'CASH', { paymentId: 'PAY-002' });
    const cashProcessing = lifecycle.startPaymentProcessing(cash, {
      paymentId: 'PAY-002',
    });
    const cashPaid = lifecycle.markPaymentSucceeded(cashProcessing, {
      paymentId: 'PAY-002',
      result: succeededResult('CASH', { paymentId: 'PAY-002' }),
    });

    expect([
      card.status,
      cardProcessing.status,
      cardUncertain.status,
      cardFailed.status,
    ]).toEqual(['PENDING', 'PROCESSING', 'UNCERTAIN', 'FAILED']);
    expect(cashPaid).toMatchObject({
      status: 'SUCCEEDED',
      receivedAmount: 2000,
      appliedAmount: 1210,
      changeAmount: 790,
    });
    expect(lifecycle.isTerminalPayment(cardFailed)).toBe(true);
    expect(lifecycle.isTerminalPayment(cashPaid)).toBe(true);
    expect(cardFailed.appliedAmount + cashPaid.appliedAmount).toBe(1210);
  });

  it('switching from card to cash cancels the card attempt, never changes its method', () => {
    const cancelled = lifecycle.cancelPayment(paymentWith('PENDING', 'CARD'), {
      paymentId: 'PAY-001',
    });
    expect(cancelled).toMatchObject({ status: 'CANCELLED', method: 'CARD' });
  });
});
