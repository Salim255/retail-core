import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentStateErrorCode } from '../../../payment-state/types/payment-state-error-code.enum.js';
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
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { PaymentLifecycleErrorCode } from '../../types/payment-lifecycle-error-code.enum.js';
import { PaymentLifecycleInvariantsServiceImpl } from '../payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';

describe('PaymentLifecycleInvariantsServiceImpl', () => {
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

  describe('transition policy', () => {
    it.each(MATRIX)('%s -> %s permitted: %s', (from, to, permitted) => {
      expect(invariants.canTransition(from, to)).toBe(permitted);
    });
    it('permits exactly seven transitions', () => {
      expect(
        MATRIX.filter(([from, to]) => invariants.canTransition(from, to)),
      ).toHaveLength(7);
    });
    it.each([
      ['PENDING', false],
      ['PROCESSING', false],
      ['UNCERTAIN', false],
      ['SUCCEEDED', true],
      ['FAILED', true],
      ['CANCELLED', true],
    ] as const)('%s terminal: %s', (status, terminal) => {
      expect(invariants.isTerminalStatus(status)).toBe(terminal);
    });
    it.each(['PAID', 'pending', '', null])(
      'PLI-01 rejects the target %s',
      (status) => {
        expect(() => invariants.validateTargetStatus(bad(status))).toThrow(
          errorWith(PaymentLifecycleErrorCode.INVALID_TARGET_STATUS),
        );
      },
    );
    it('rejects a transition outside the policy', () => {
      expect(() =>
        invariants.validateTransitionAllowed(
          paymentWith('PENDING'),
          'PROCESSING',
        ),
      ).not.toThrow();
      expect(() =>
        invariants.validateTransitionAllowed(
          paymentWith('PENDING'),
          'SUCCEEDED',
        ),
      ).toThrow(
        errorWith(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED),
      );
    });
  });

  describe('payment and command', () => {
    it('PLM-01 delegates payment validation to Payment State', () => {
      expect(() =>
        invariants.validatePaymentState(paymentWith('PENDING')),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentState(
          paymentWith('PENDING', 'CASH', { receivedAmount: 5 }),
        ),
      ).toThrow(errorWith(PaymentStateErrorCode.RECEIVED_AMOUNT_MISMATCH));
    });
    it.each([null, undefined, 'PAY-001'])(
      'rejects %s as a command',
      (value) => {
        expect(() => invariants.validateLifecycleCommand(bad(value))).toThrow(
          errorWith(PaymentLifecycleErrorCode.INVALID_LIFECYCLE_COMMAND),
        );
      },
    );
    it('rejects properties outside the given fields', () => {
      expect(() =>
        invariants.validateCommandHasOnlyFields({ paymentId: 'PAY-001' }, [
          'paymentId',
        ]),
      ).not.toThrow();
      expect(() =>
        invariants.validateCommandHasOnlyFields(
          bad({ paymentId: 'PAY-001', status: 'SUCCEEDED' }),
          ['paymentId'],
        ),
      ).toThrow(
        errorWith(PaymentLifecycleErrorCode.UNEXPECTED_COMMAND_PROPERTY),
      );
    });
    it.each(['', '  ', null, 7])('rejects the payment id %s', (id) => {
      expect(() => invariants.validateCommandPaymentId(bad(id))).toThrow(
        errorWith(PaymentLifecycleErrorCode.INVALID_PAYMENT_ID),
      );
    });
    it('PLM-02 rejects a command for another payment, case-sensitively', () => {
      expect(() =>
        invariants.validateCommandMatchesPayment(
          { paymentId: 'PAY-001' },
          paymentWith('PENDING'),
        ),
      ).not.toThrow();
      expect(() =>
        invariants.validateCommandMatchesPayment(
          { paymentId: 'pay-001' },
          paymentWith('PENDING'),
        ),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.PAYMENT_ID_MISMATCH));
    });
  });

  describe('execution result', () => {
    const payment = paymentWith('PROCESSING');
    it.each([null, undefined, 'SUCCEEDED'])(
      'rejects %s as a result',
      (value) => {
        expect(() => invariants.validatePaymentResult(bad(value))).toThrow(
          errorWith(PaymentLifecycleErrorCode.INVALID_PAYMENT_RESULT),
        );
      },
    );
    it.each([
      [
        'another payment',
        { paymentId: 'PAY-002' },
        'validateResultPaymentIdMatches',
        PaymentLifecycleErrorCode.RESULT_PAYMENT_MISMATCH,
      ],
      [
        'another sale',
        { saleId: 'SAL-002' },
        'validateResultAssociationsMatch',
        PaymentLifecycleErrorCode.RESULT_ASSOCIATION_MISMATCH,
      ],
      [
        'another checkout',
        { checkoutId: 'CHK-002' },
        'validateResultAssociationsMatch',
        PaymentLifecycleErrorCode.RESULT_ASSOCIATION_MISMATCH,
      ],
      [
        'another method',
        { method: 'CARD' as const },
        'validateResultMethodMatches',
        PaymentLifecycleErrorCode.RESULT_METHOD_MISMATCH,
      ],
      [
        'another required amount',
        { requiredAmount: 1000 },
        'validateResultRequiredAmountMatches',
        PaymentLifecycleErrorCode.RESULT_REQUIRED_AMOUNT_MISMATCH,
      ],
      [
        'another currency',
        { currency: 'USD' },
        'validateResultCurrencyMatches',
        PaymentLifecycleErrorCode.RESULT_CURRENCY_MISMATCH,
      ],
    ] as const)('rejects a result for %s', (_label, changes, method, code) => {
      expect(() =>
        invariants[method](payment, succeededResult()),
      ).not.toThrow();
      expect(() =>
        invariants[method](payment, succeededResult('CASH', changes)),
      ).toThrow(errorWith(code));
    });
    it('rejects an unexpected outcome', () => {
      expect(() =>
        invariants.validateResultOutcome(failedResult(), 'FAILED'),
      ).not.toThrow();
      expect(() =>
        invariants.validateResultOutcome(uncertainResult(), 'FAILED'),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.RESULT_OUTCOME_MISMATCH));
    });
    it('PLM-17 rejects a reason on success; PLM-27 / PLM-32 require one otherwise', () => {
      expect(() =>
        invariants.validateResultHasNoReason(succeededResult()),
      ).not.toThrow();
      expect(() =>
        invariants.validateResultHasNoReason(
          succeededResult('CASH', { reason: 'X' }),
        ),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.UNEXPECTED_RESULT_REASON));
      expect(() =>
        invariants.validateResultHasReason(failedResult()),
      ).not.toThrow();
      for (const reason of [null, '', '   ']) {
        expect(() =>
          invariants.validateResultHasReason(failedResult('CASH', { reason })),
        ).toThrow(errorWith(PaymentLifecycleErrorCode.MISSING_RESULT_REASON));
      }
    });
    it.each([
      [
        'applied below required',
        { receivedAmount: 1000, appliedAmount: 1000, changeAmount: 0 },
        PaymentLifecycleErrorCode.APPLIED_AMOUNT_MISMATCH,
      ],
      [
        'applied above required',
        { receivedAmount: 2000, appliedAmount: 1300, changeAmount: 700 },
        PaymentLifecycleErrorCode.APPLIED_AMOUNT_MISMATCH,
      ],
      [
        'incorrect change',
        { changeAmount: 500 },
        PaymentLifecycleErrorCode.RECEIVED_AMOUNT_MISMATCH,
      ],
      [
        'a fractional amount',
        { changeAmount: 7.9 },
        PaymentLifecycleErrorCode.INVALID_RESULT_AMOUNT,
      ],
    ] as const)(
      'PLM-14..15 rejects a success with %s',
      (_label, changes, code) => {
        expect(() =>
          invariants.validateResultAmountsForStatus(
            succeededResult(),
            'SUCCEEDED',
          ),
        ).not.toThrow();
        expect(() =>
          invariants.validateResultAmountsForStatus(
            succeededResult('CASH', changes),
            'SUCCEEDED',
          ),
        ).toThrow(errorWith(code));
      },
    );
    it('PLM-16 rejects card change', () => {
      expect(() =>
        invariants.validateResultAmountsForStatus(
          succeededResult('CARD', { receivedAmount: 2000, changeAmount: 790 }),
          'SUCCEEDED',
        ),
      ).toThrow(errorWith(PaymentLifecycleErrorCode.CARD_CHANGE_NOT_ALLOWED));
    });
    it.each(['FAILED', 'UNCERTAIN'] as const)(
      'PLM-24..26 / PLM-34 rejects money on a %s result',
      (status) => {
        expect(() =>
          invariants.validateResultAmountsForStatus(failedResult(), status),
        ).not.toThrow();
        expect(() =>
          invariants.validateResultAmountsForStatus(
            failedResult('CASH', { receivedAmount: 1210, appliedAmount: 1210 }),
            status,
          ),
        ).toThrow(
          errorWith(PaymentLifecycleErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED),
        );
      },
    );
  });
});
