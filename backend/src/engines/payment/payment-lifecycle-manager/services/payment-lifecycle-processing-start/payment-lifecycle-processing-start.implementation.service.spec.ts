import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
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
import { PaymentLifecycleProcessingStartServiceImpl } from '../payment-lifecycle-processing-start/payment-lifecycle-processing-start.implementation.service.js';

describe('PaymentLifecycleProcessingStartServiceImpl', () => {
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
  const processingStart = new PaymentLifecycleProcessingStartServiceImpl(
    transition,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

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

  it.each(STATUSES)('from %s: accepted only from PENDING', (status) => {
    const run = () =>
      processingStart.startPaymentProcessing(paymentWith(status), {
        paymentId: 'PAY-001',
      });
    if (['PENDING'].includes(status)) expect(run).not.toThrow();
    else
      expect(run).toThrow(
        errorWith(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED),
      );
  });

  it('PENDING -> PROCESSING with every other field unchanged', () => {
    const pending = paymentWith('PENDING', 'CARD');
    const started = processingStart.startPaymentProcessing(pending, {
      paymentId: 'PAY-001',
    });
    expect(started).toEqual({ ...pending, status: 'PROCESSING' });
    expect(Object.isFrozen(started)).toBe(true);
    expect(pending.status).toBe('PENDING');
  });
  it('rejects a command for another payment or with extra properties', () => {
    expect(() =>
      processingStart.startPaymentProcessing(paymentWith('PENDING'), {
        paymentId: 'PAY-002',
      }),
    ).toThrow(errorWith(PaymentLifecycleErrorCode.PAYMENT_ID_MISMATCH));
    expect(() =>
      processingStart.startPaymentProcessing(
        paymentWith('PENDING'),
        bad({ paymentId: 'PAY-001', status: 'PROCESSING' }),
      ),
    ).toThrow(errorWith(PaymentLifecycleErrorCode.UNEXPECTED_COMMAND_PROPERTY));
  });
  it('never starts an UNCERTAIN payment again', () => {
    expect(() =>
      processingStart.startPaymentProcessing(paymentWith('UNCERTAIN'), {
        paymentId: 'PAY-001',
      }),
    ).toThrow(
      errorWith(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED),
    );
  });
});
