import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentStateErrorCode } from '../../../payment-state/types/payment-state-error-code.enum.js';
import { PaymentStateInvariantsServiceImpl } from '../../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { CashPaymentCommand } from '../../types/cash-payment-command.type.js';
import { CashExecutionEvidence } from '../../types/cash-execution-evidence.type.js';
import { CardExecutionEvidence } from '../../types/card-execution-evidence.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import { PaymentMethodHandlerErrorCode } from '../../types/payment-method-handler-error-code.enum.js';
import { PaymentMethodResultReason } from '../../types/payment-method-result-reason.enum.js';
import { PaymentMethodInvariantsServiceImpl } from '../payment-method-invariants/payment-method-invariants.implementation.service.js';
import { PaymentMethodResultNormalizationServiceImpl } from '../payment-method-result-normalization/payment-method-result-normalization.implementation.service.js';
import { PaymentMethodCashHandlingServiceImpl } from '../payment-method-cash-handling/payment-method-cash-handling.implementation.service.js';

describe('PaymentMethodCashHandlingServiceImpl', () => {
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
  // Payment State
  const paymentStateInvariants = new PaymentStateInvariantsServiceImpl(
    paymentAmountValidator,
  );
  const paymentState = new PaymentStateServiceImpl(
    paymentStateInvariants,
    new PaymentStateCreationServiceImpl(paymentStateInvariants),
    new PaymentStateIdentityServiceImpl(paymentStateInvariants),
  );
  // Payment Method Handler
  const invariants = new PaymentMethodInvariantsServiceImpl(
    paymentState,
    paymentAmountValidator,
  );
  const normalization = new PaymentMethodResultNormalizationServiceImpl(
    invariants,
  );
  const cashHandling = new PaymentMethodCashHandlingServiceImpl(
    invariants,
    normalization,
    paymentAmountValidator,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  /** PAY-001 of SAL-001 / CHK-001: EUR 12.10, PROCESSING, nothing confirmed. */
  const paymentWith = (
    method: PaymentMethod,
    changes: Partial<PaymentState> = {},
  ): PaymentState =>
    Object.freeze({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method,
      currency: 'EUR',
      requiredAmount: 1210,
      receivedAmount: 0,
      appliedAmount: 0,
      changeAmount: 0,
      status: 'PROCESSING' as PaymentStatus,
      ...changes,
    });
  const cashPayment = paymentWith('CASH');
  const cardPayment = paymentWith('CARD');
  /** The same payment once SUCCEEDED (a valid terminal state). */
  const succeeded = (payment: PaymentState): PaymentState =>
    Object.freeze({
      ...payment,
      status: 'SUCCEEDED' as const,
      receivedAmount: payment.requiredAmount,
      appliedAmount: payment.requiredAmount,
    });

  const cashCommand = (
    tenderedAmount = 2000,
    paymentId = 'PAY-001',
  ): CashPaymentCommand => Object.freeze({ paymentId, tenderedAmount });
  const cashCompleted = (
    receivedAmount = 2000,
    returnedChange = 790,
    paymentId = 'PAY-001',
  ): CashExecutionEvidence =>
    Object.freeze({
      paymentId,
      outcome: 'COMPLETED' as const,
      receivedAmount,
      returnedChange,
    });
  const cashNotCollected: CashExecutionEvidence = Object.freeze({
    paymentId: 'PAY-001',
    outcome: 'NOT_COLLECTED' as const,
  });
  const cashUnknown: CashExecutionEvidence = Object.freeze({
    paymentId: 'PAY-001',
    outcome: 'UNKNOWN' as const,
  });

  const cardApproved = (
    chargedAmount = 1210,
    currency = 'EUR',
    paymentId = 'PAY-001',
  ): CardExecutionEvidence =>
    Object.freeze({
      paymentId,
      outcome: 'APPROVED' as const,
      chargedAmount,
      currency,
    });

  /** The common result shape for PAY-001 with the given outcome fields. */
  const resultOf = (
    method: PaymentMethod,
    changes: Partial<PaymentMethodResult>,
  ): PaymentMethodResult => ({
    paymentId: 'PAY-001',
    saleId: 'SAL-001',
    checkoutId: 'CHK-001',
    method,
    currency: 'EUR',
    requiredAmount: 1210,
    outcome: 'SUCCEEDED',
    receivedAmount: 0,
    appliedAmount: 0,
    changeAmount: 0,
    reason: null,
    ...changes,
  });

  const handle = (
    payment: PaymentState = cashPayment,
    command: CashPaymentCommand = cashCommand(),
    evidence: CashExecutionEvidence = cashCompleted(),
  ) => cashHandling.handleCashPayment(payment, command, evidence);

  describe('successful payments', () => {
    it('EUR 20.00 for EUR 12.10, 7.90 returned: SUCCEEDED', () => {
      expect(handle()).toEqual(
        resultOf('CASH', {
          receivedAmount: 2000,
          appliedAmount: 1210,
          changeAmount: 790,
        }),
      );
    });
    it('exact tender, no change: SUCCEEDED', () => {
      expect(
        handle(cashPayment, cashCommand(1210), cashCompleted(1210, 0)),
      ).toEqual(
        resultOf('CASH', {
          receivedAmount: 1210,
          appliedAmount: 1210,
          changeAmount: 0,
        }),
      );
    });
    it('returns a frozen result and leaves its inputs untouched', () => {
      const command = cashCommand();
      const evidence = cashCompleted();
      const before = JSON.stringify([cashPayment, command, evidence]);
      const result = handle(cashPayment, command, evidence);
      expect(Object.isFrozen(result)).toBe(true);
      expect(JSON.stringify([cashPayment, command, evidence])).toBe(before);
    });
    it('is deterministic', () => {
      expect(handle()).toEqual(handle());
    });
  });

  describe('failed and unresolved operations', () => {
    it('NOT_COLLECTED: FAILED, nothing retained', () => {
      expect(handle(cashPayment, cashCommand(), cashNotCollected)).toEqual(
        resultOf('CASH', {
          outcome: 'FAILED',
          reason: PaymentMethodResultReason.CASH_NOT_COLLECTED,
        }),
      );
    });
    it('UNKNOWN: UNCERTAIN', () => {
      expect(handle(cashPayment, cashCommand(), cashUnknown)).toEqual(
        resultOf('CASH', {
          outcome: 'UNCERTAIN',
          reason: PaymentMethodResultReason.CASH_OUTCOME_UNKNOWN,
        }),
      );
    });
    it.each([
      [700, PaymentMethodResultReason.CASH_CHANGE_MISMATCH],
      [0, PaymentMethodResultReason.CASH_CHANGE_MISMATCH],
      [800, PaymentMethodResultReason.CASH_CHANGE_MISMATCH],
    ])('change %s returned instead of 790: UNCERTAIN', (returned, reason) => {
      expect(
        handle(cashPayment, cashCommand(), cashCompleted(2000, returned)),
      ).toEqual(resultOf('CASH', { outcome: 'UNCERTAIN', reason }));
    });
    it('a receipt other than the tender: UNCERTAIN', () => {
      expect(
        handle(cashPayment, cashCommand(), cashCompleted(5000, 790)).reason,
      ).toBe(PaymentMethodResultReason.CASH_RECEIPT_MISMATCH);
    });
  });

  describe('rejected before any cash is collected', () => {
    it.each([
      [
        'below the required amount',
        1000,
        PaymentMethodHandlerErrorCode.INSUFFICIENT_TENDERED_AMOUNT,
      ],
      ['zero', 0, PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT],
      [
        'negative',
        -2000,
        PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT,
      ],
      [
        'a fraction of a cent',
        2000.5,
        PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT,
      ],
      [
        'unsafe',
        Number.MAX_SAFE_INTEGER + 2,
        PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT,
      ],
    ])('a tender %s', (_label, tendered, code) => {
      expect(() =>
        handle(cashPayment, cashCommand(tendered), cashNotCollected),
      ).toThrow(errorWith(code));
    });
    it('a command with unexpected properties', () => {
      expect(() =>
        handle(cashPayment, bad({ ...cashCommand(), appliedAmount: 1210 })),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_COMMAND_PROPERTY),
      );
    });
    it('a missing command', () => {
      expect(() => handle(cashPayment, bad(null))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_PAYMENT_COMMAND),
      );
    });
    it('a command for another payment', () => {
      expect(() => handle(cashPayment, cashCommand(2000, 'PAY-002'))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_ID_MISMATCH),
      );
    });
    it('a CARD payment', () => {
      expect(() => handle(cardPayment)).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_METHOD_MISMATCH),
      );
    });
    it.each(['PENDING', 'UNCERTAIN', 'FAILED', 'CANCELLED'] as const)(
      'a %s payment',
      (status) => {
        expect(() => handle(paymentWith('CASH', { status }))).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_PROCESSING),
        );
      },
    );
    it('a SUCCEEDED payment', () => {
      expect(() => handle(succeeded(cashPayment))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_PROCESSING),
      );
    });
    it('an invalid payment', () => {
      expect(() => handle(paymentWith('CASH', { paymentId: '' }))).toThrow(
        errorWith(PaymentStateErrorCode.INVALID_PAYMENT_ID),
      );
    });
  });

  describe('evidence rejected for resolution', () => {
    it('evidence of another payment', () => {
      expect(() =>
        handle(cashPayment, cashCommand(), cashCompleted(2000, 790, 'PAY-002')),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.EVIDENCE_PAYMENT_MISMATCH),
      );
    });
    it('missing evidence', () => {
      expect(() =>
        cashHandling.handleCashPayment(
          cashPayment,
          cashCommand(),
          bad(undefined),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_EXECUTION_EVIDENCE),
      );
    });
    it('card evidence given to the cash handler', () => {
      expect(() =>
        handle(cashPayment, cashCommand(), bad(cardApproved())),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNKNOWN_EXECUTION_OUTCOME),
      );
    });
    it('COMPLETED without valid confirmed amounts', () => {
      expect(() =>
        handle(
          cashPayment,
          cashCommand(),
          bad({
            paymentId: 'PAY-001',
            outcome: 'COMPLETED',
            receivedAmount: 2000,
          }),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_AMOUNT),
      );
    });
    it('NOT_COLLECTED that claims a receipt', () => {
      expect(() =>
        handle(
          cashPayment,
          cashCommand(),
          bad({ ...cashNotCollected, receivedAmount: 2000 }),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_EVIDENCE_PROPERTY),
      );
    });
  });

  it('checks the command before the payment', () => {
    expect(() =>
      handle(paymentWith('CARD', { status: 'PENDING' }), cashCommand(0)),
    ).toThrow(errorWith(PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT));
  });
  describe('resolveCashPayment: the original operation of an UNCERTAIN payment', () => {
    const uncertain = paymentWith('CASH', { status: 'UNCERTAIN' });
    const resolve = (
      evidence: CashExecutionEvidence,
      payment: PaymentState = uncertain,
      command: CashPaymentCommand = cashCommand(),
    ) => cashHandling.resolveCashPayment(payment, command, evidence);

    it('confirmed receipt and change: SUCCEEDED with the original tender', () => {
      expect(resolve(cashCompleted())).toEqual(
        resultOf('CASH', {
          outcome: 'SUCCEEDED',
          receivedAmount: 2000,
          appliedAmount: 1210,
          changeAmount: 790,
          reason: null,
        }),
      );
    });
    it('confirmed non-collection: FAILED', () => {
      expect(resolve(cashNotCollected)).toMatchObject({
        outcome: 'FAILED',
        reason: PaymentMethodResultReason.CASH_NOT_COLLECTED,
      });
    });
    it('still unknown: UNCERTAIN', () => {
      expect(resolve(cashUnknown)).toMatchObject({
        outcome: 'UNCERTAIN',
        reason: PaymentMethodResultReason.CASH_OUTCOME_UNKNOWN,
      });
    });
    it('a wrong change stays UNCERTAIN', () => {
      expect(resolve(cashCompleted(2000, 700))).toMatchObject({
        outcome: 'UNCERTAIN',
        reason: PaymentMethodResultReason.CASH_CHANGE_MISMATCH,
      });
    });
    it('rejects a payment that is not UNCERTAIN', () => {
      expect(() => resolve(cashCompleted(), cashPayment)).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_UNCERTAIN),
      );
    });
    it('rejects evidence about another payment', () => {
      expect(() => resolve(cashCompleted(2000, 790, 'PAY-002'))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.EVIDENCE_PAYMENT_MISMATCH),
      );
    });
    it('checks the original command like an execution', () => {
      expect(() =>
        resolve(cashCompleted(), uncertain, cashCommand(1000)),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INSUFFICIENT_TENDERED_AMOUNT),
      );
    });
    it('never modifies the payment', () => {
      resolve(cashCompleted());
      expect(uncertain.status).toBe('UNCERTAIN');
    });
  });
});
