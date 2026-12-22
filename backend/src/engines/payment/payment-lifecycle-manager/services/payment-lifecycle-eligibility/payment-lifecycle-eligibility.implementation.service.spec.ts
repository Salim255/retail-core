import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentStateErrorCode } from '../../../payment-state/types/payment-state-error-code.enum.js';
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
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { PaymentLifecycleErrorCode } from '../../types/payment-lifecycle-error-code.enum.js';
import { PaymentLifecycleInvariantsServiceImpl } from '../payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleEligibilityServiceImpl } from '../payment-lifecycle-eligibility/payment-lifecycle-eligibility.implementation.service.js';

describe('PaymentLifecycleEligibilityServiceImpl', () => {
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
  const eligibility = new PaymentLifecycleEligibilityServiceImpl(invariants);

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

  it.each(MATRIX)('canTransitionTo: %s -> %s is %s', (from, to, permitted) => {
    expect(eligibility.canTransitionTo(paymentWith(from), to)).toBe(permitted);
  });

  it('only checks structure: PROCESSING -> SUCCEEDED proves no money', () => {
    expect(
      eligibility.canTransitionTo(paymentWith('PROCESSING'), 'SUCCEEDED'),
    ).toBe(true);
  });

  it('rejects an unknown target status', () => {
    expect(() =>
      eligibility.canTransitionTo(paymentWith('PENDING'), bad('PAID')),
    ).toThrow(errorWith(PaymentLifecycleErrorCode.INVALID_TARGET_STATUS));
  });

  it('rejects an invalid payment', () => {
    expect(() =>
      eligibility.canTransitionTo(
        paymentWith('PENDING', 'CASH', { paymentId: '' }),
        'PROCESSING',
      ),
    ).toThrow(errorWith(PaymentStateErrorCode.INVALID_PAYMENT_ID));
    expect(() => eligibility.isTerminalPayment(bad(null))).toThrow(
      errorWith(PaymentStateErrorCode.INVALID_PAYMENT_STATE),
    );
  });

  it.each([
    ['PENDING', false, true],
    ['PROCESSING', false, true],
    ['UNCERTAIN', false, true],
    ['SUCCEEDED', true, false],
    ['FAILED', true, false],
    ['CANCELLED', true, false],
  ] as const)(
    '%s: terminal %s, unresolved %s',
    (status, terminal, unresolved) => {
      expect(eligibility.isTerminalPayment(paymentWith(status))).toBe(terminal);
      expect(eligibility.isUnresolvedPayment(paymentWith(status))).toBe(
        unresolved,
      );
    },
  );
});
