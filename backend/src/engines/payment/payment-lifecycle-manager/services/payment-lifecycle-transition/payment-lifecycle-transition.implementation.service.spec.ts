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
import { PaymentStateTransitionServiceImpl } from '../../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { PaymentLifecycleErrorCode } from '../../types/payment-lifecycle-error-code.enum.js';
import { PaymentLifecycleInvariantsServiceImpl } from '../payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleTransitionServiceImpl } from '../payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';

describe('PaymentLifecycleTransitionServiceImpl', () => {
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

  describe('assertPaymentIdentityMatches', () => {
    const fields = ['paymentId'];
    it('accepts a command for the payment', () => {
      expect(() =>
        transition.assertPaymentIdentityMatches(
          paymentWith('PENDING'),
          { paymentId: 'PAY-001' },
          fields,
        ),
      ).not.toThrow();
    });
    it('checks the command before the payment', () => {
      expect(() =>
        transition.assertPaymentIdentityMatches(
          bad(null),
          { paymentId: '' },
          fields,
        ),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.INVALID_PAYMENT_ID));
    });
    it('rejects an unexpected property, an invalid payment or another payment', () => {
      expect(() =>
        transition.assertPaymentIdentityMatches(
          paymentWith('PENDING'),
          bad({ paymentId: 'PAY-001', x: 1 }),
          fields,
        ),
      ).toThrow(
        errorWith(PaymentLifecycleErrorCode.UNEXPECTED_COMMAND_PROPERTY),
      );
      expect(() =>
        transition.assertPaymentIdentityMatches(
          paymentWith('PENDING', 'CASH', { status: bad('PAID') }),
          { paymentId: 'PAY-001' },
          fields,
        ),
      ).toThrow(errorWith(PaymentStateErrorCode.INVALID_PAYMENT_STATUS));
      expect(() =>
        transition.assertPaymentIdentityMatches(
          paymentWith('PENDING'),
          { paymentId: 'PAY-002' },
          fields,
        ),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.PAYMENT_ID_MISMATCH));
    });
  });

  describe('assertPaymentTransitionAllowed', () => {
    it.each(MATRIX)('%s -> %s allowed: %s', (from, to, permitted) => {
      const check = () =>
        transition.assertPaymentTransitionAllowed(paymentWith(from), to);
      if (permitted) expect(check).not.toThrow();
      else
        expect(check).toThrow(
          errorWith(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED),
        );
    });
  });

  describe('transitionPayment', () => {
    it('returns one complete, frozen state and keeps the original', () => {
      const current = paymentWith('PROCESSING');
      const next = transition.transitionPayment(current, {
        status: 'SUCCEEDED',
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
      });
      expect(next).toMatchObject({
        status: 'SUCCEEDED',
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
      });
      expect(Object.isFrozen(next)).toBe(true);
      expect(current.status).toBe('PROCESSING');
      expect(current.appliedAmount).toBe(0);
    });
    it('never produces SUCCEEDED without the amounts', () => {
      expect(() =>
        transition.transitionPayment(paymentWith('PROCESSING'), {
          status: 'SUCCEEDED',
        }),
      ).toThrow(errorWith(PaymentStateErrorCode.REQUIRED_AMOUNT_NOT_SATISFIED));
    });
    it('cannot change the method, required amount or currency', () => {
      for (const [field, code] of [
        ['method', PaymentStateErrorCode.METHOD_CHANGE_NOT_ALLOWED],
        [
          'requiredAmount',
          PaymentStateErrorCode.REQUIRED_AMOUNT_CHANGE_NOT_ALLOWED,
        ],
        ['currency', PaymentStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED],
        ['paymentId', PaymentStateErrorCode.PAYMENT_ID_CHANGE_NOT_ALLOWED],
      ] as const) {
        expect(() =>
          transition.transitionPayment(
            paymentWith('PENDING'),
            bad({ status: 'PROCESSING', [field]: 'X' }),
          ),
        ).toThrow(errorWith(code));
      }
    });
  });
});
