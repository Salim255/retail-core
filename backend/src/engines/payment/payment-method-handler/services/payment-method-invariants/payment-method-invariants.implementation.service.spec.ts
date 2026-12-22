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
import { CardPaymentCommand } from '../../types/card-payment-command.type.js';
import { CardExecutionEvidence } from '../../types/card-execution-evidence.type.js';
import { PaymentMethodInput } from '../../types/payment-method-input.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import { PaymentMethodHandlerErrorCode } from '../../types/payment-method-handler-error-code.enum.js';
import { PaymentMethodResultReason } from '../../types/payment-method-result-reason.enum.js';
import { PaymentMethodInvariantsServiceImpl } from '../payment-method-invariants/payment-method-invariants.implementation.service.js';

describe('PaymentMethodInvariantsServiceImpl', () => {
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

  const cardCommand = (paymentId = 'PAY-001'): CardPaymentCommand =>
    Object.freeze({ paymentId });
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
  const cardDeclined = (reason = 'CARD_DECLINED'): CardExecutionEvidence =>
    Object.freeze({
      paymentId: 'PAY-001',
      outcome: 'DECLINED' as const,
      reason,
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

  describe('method selection', () => {
    it('accepts an object input with only its three fields', () => {
      const input: PaymentMethodInput = {
        method: 'CASH',
        command: cashCommand(),
        evidence: cashCompleted(),
      };
      expect(() => invariants.validatePaymentMethodInput(input)).not.toThrow();
      expect(() =>
        invariants.validateInputHasOnlyKnownProperties(input),
      ).not.toThrow();
    });
    it.each([null, undefined, 'CASH'])('rejects %s as an input', (value) => {
      expect(() => invariants.validatePaymentMethodInput(bad(value))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_PAYMENT_METHOD_INPUT),
      );
    });
    it('rejects an input with an unexpected property', () => {
      expect(() =>
        invariants.validateInputHasOnlyKnownProperties(
          bad({
            method: 'CASH',
            command: cashCommand(),
            evidence: cashCompleted(),
            approved: true,
          }),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_INPUT_PROPERTY),
      );
    });
    it.each(['CASH', 'CARD'] as const)('supports %s', (method) => {
      expect(() =>
        invariants.validatePaymentMethodIsSupported(method),
      ).not.toThrow();
    });
    it.each(['VOUCHER', 'GIFT_CARD', 'cash', '', null])(
      'rejects the method %s',
      (method) => {
        expect(() =>
          invariants.validatePaymentMethodIsSupported(bad(method)),
        ).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.UNSUPPORTED_PAYMENT_METHOD),
        );
      },
    );
    it("rejects a method other than the payment's", () => {
      expect(() =>
        invariants.validateMethodMatchesPayment(cashPayment, 'CASH'),
      ).not.toThrow();
      expect(() =>
        invariants.validateMethodMatchesPayment(cashPayment, 'CARD'),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_METHOD_MISMATCH),
      );
    });
  });

  describe('current payment', () => {
    it('delegates payment validation to Payment State', () => {
      expect(() => invariants.validatePaymentState(cashPayment)).not.toThrow();
      expect(() =>
        invariants.validatePaymentState(
          paymentWith('CASH', { requiredAmount: 0 }),
        ),
      ).toThrow(errorWith(PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT));
    });
    it.each([
      'PENDING',
      'UNCERTAIN',
      'SUCCEEDED',
      'FAILED',
      'CANCELLED',
    ] as const)('rejects a %s payment for execution', (status) => {
      expect(() =>
        invariants.validatePaymentIsProcessing(paymentWith('CASH', { status })),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_PROCESSING),
      );
    });
    it('accepts a PROCESSING payment', () => {
      expect(() =>
        invariants.validatePaymentIsProcessing(cashPayment),
      ).not.toThrow();
    });
  });

  describe('command', () => {
    it.each([null, undefined, 'PAY-001'])(
      'rejects %s as a command',
      (value) => {
        expect(() => invariants.validatePaymentCommand(bad(value))).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.INVALID_PAYMENT_COMMAND),
        );
      },
    );
    it('rejects unexpected cash command properties', () => {
      expect(() =>
        invariants.validateCashCommandHasOnlyKnownProperties(cashCommand()),
      ).not.toThrow();
      expect(() =>
        invariants.validateCashCommandHasOnlyKnownProperties(
          bad({ ...cashCommand(), changeAmount: 790 }),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_COMMAND_PROPERTY),
      );
    });
    it('rejects unexpected card command properties', () => {
      expect(() =>
        invariants.validateCardCommandHasOnlyKnownProperties(cardCommand()),
      ).not.toThrow();
      for (const extra of [{ amount: 1210 }, { cardNumber: '4111' }]) {
        expect(() =>
          invariants.validateCardCommandHasOnlyKnownProperties(
            bad({ ...cardCommand(), ...extra }),
          ),
        ).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_COMMAND_PROPERTY),
        );
      }
    });
    it.each(['', '  ', null, 1])('rejects the payment id %s', (id) => {
      expect(() => invariants.validateCommandPaymentId(bad(id))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_PAYMENT_ID),
      );
    });
    it('CASH-02 / CARD-02 rejects a command for another payment, case-sensitively', () => {
      expect(() =>
        invariants.validateCommandMatchesPayment(cashCommand(), cashPayment),
      ).not.toThrow();
      expect(() =>
        invariants.validateCommandMatchesPayment(
          cashCommand(2000, 'pay-001'),
          cashPayment,
        ),
      ).toThrow(errorWith(PaymentMethodHandlerErrorCode.PAYMENT_ID_MISMATCH));
    });
    it.each([
      0,
      -100,
      12.5,
      Number.MAX_SAFE_INTEGER + 1,
      Number.NaN,
      Infinity,
      null,
      '2000',
    ])('CASH-05 rejects the tender %s', (amount) => {
      expect(() => invariants.validateTenderedAmount(bad(amount))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT),
      );
    });
    it('CASH-06 requires the tender to cover the required amount', () => {
      expect(() =>
        invariants.validateTenderCoversRequiredAmount(cashPayment, 1210),
      ).not.toThrow();
      expect(() =>
        invariants.validateTenderCoversRequiredAmount(cashPayment, 2000),
      ).not.toThrow();
      expect(() =>
        invariants.validateTenderCoversRequiredAmount(cashPayment, 1209),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INSUFFICIENT_TENDERED_AMOUNT),
      );
    });
  });

  describe('evidence', () => {
    it.each([null, undefined, 'APPROVED'])(
      'rejects %s as evidence',
      (value) => {
        expect(() => invariants.validateExecutionEvidence(bad(value))).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.INVALID_EXECUTION_EVIDENCE),
        );
      },
    );
    it('rejects unknown outcomes', () => {
      expect(() =>
        invariants.validateCashEvidenceOutcome(cashCompleted()),
      ).not.toThrow();
      expect(() =>
        invariants.validateCardEvidenceOutcome(cardApproved()),
      ).not.toThrow();
      for (const outcome of ['APPROVED', 'SUCCEEDED', 'toString', '']) {
        expect(() =>
          invariants.validateCashEvidenceOutcome(
            bad({ paymentId: 'PAY-001', outcome }),
          ),
        ).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.UNKNOWN_EXECUTION_OUTCOME),
        );
      }
      for (const outcome of ['COMPLETED', 'FAILED', 'constructor']) {
        expect(() =>
          invariants.validateCardEvidenceOutcome(
            bad({ paymentId: 'PAY-001', outcome }),
          ),
        ).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.UNKNOWN_EXECUTION_OUTCOME),
        );
      }
    });
    it('rejects properties another outcome would carry', () => {
      expect(() =>
        invariants.validateCashEvidenceHasOnlyKnownProperties(cashCompleted()),
      ).not.toThrow();
      expect(() =>
        invariants.validateCashEvidenceHasOnlyKnownProperties(
          bad({ ...cashNotCollected, receivedAmount: 2000 }),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_EVIDENCE_PROPERTY),
      );
      expect(() =>
        invariants.validateCardEvidenceHasOnlyKnownProperties(cardDeclined()),
      ).not.toThrow();
      expect(() =>
        invariants.validateCardEvidenceHasOnlyKnownProperties(
          bad({ ...cardDeclined(), chargedAmount: 0 }),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_EVIDENCE_PROPERTY),
      );
    });
    it('rejects evidence about another payment', () => {
      expect(() =>
        invariants.validateEvidenceMatchesPayment(cashCompleted(), cashPayment),
      ).not.toThrow();
      expect(() =>
        invariants.validateEvidenceMatchesPayment(
          cashCompleted(2000, 790, 'PAY-002'),
          cashPayment,
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.EVIDENCE_PAYMENT_MISMATCH),
      );
    });
    it.each([-1, 1.5, Number.MAX_SAFE_INTEGER + 1, null, undefined])(
      'rejects the confirmed amount %s',
      (amount) => {
        expect(() => invariants.validateConfirmedAmount(bad(amount))).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_AMOUNT),
        );
      },
    );
    it('accepts a zero confirmed amount', () => {
      expect(() => invariants.validateConfirmedAmount(0)).not.toThrow();
    });
    it('rejects a blank currency or reason', () => {
      expect(() => invariants.validateConfirmedCurrency(' ')).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_CURRENCY),
      );
      expect(() => invariants.validateEvidenceReason(bad(undefined))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_REASON),
      );
    });
    it('confirms receipt and change only on an exact match', () => {
      expect(invariants.confirmsCashReceipt(2000, 2000)).toBe(true);
      expect(invariants.confirmsCashReceipt(1990, 2000)).toBe(false);
      expect(invariants.confirmsReturnedChange(790, 790)).toBe(true);
      expect(invariants.confirmsReturnedChange(800, 790)).toBe(false);
    });
    it('finds no discrepancy in an exact card charge', () => {
      expect(
        invariants.findCardChargeDiscrepancy(1210, 'EUR', cardPayment),
      ).toBeNull();
    });
    it.each([1209, 1211, 2000, 0])(
      'reports a charge of %s as an amount discrepancy',
      (charged) => {
        expect(
          invariants.findCardChargeDiscrepancy(charged, 'EUR', cardPayment),
        ).toBe(PaymentMethodResultReason.CARD_CHARGE_AMOUNT_MISMATCH);
      },
    );
    it('reports another currency first, case-sensitively', () => {
      expect(
        invariants.findCardChargeDiscrepancy(1000, 'eur', cardPayment),
      ).toBe(PaymentMethodResultReason.CARD_CHARGE_CURRENCY_MISMATCH);
    });
    it('lets a genuinely invalid charge through as an error', () => {
      expect(() =>
        invariants.findCardChargeDiscrepancy(-1, 'EUR', cardPayment),
      ).toThrow(expect.objectContaining({ name: 'InvalidPaymentAmountError' }));
    });
  });

  describe('normalized result', () => {
    const cashSuccess = resultOf('CASH', {
      receivedAmount: 2000,
      appliedAmount: 1210,
      changeAmount: 790,
    });

    it('PMH-01..05 rejects a result that changes the payment identity', () => {
      expect(() =>
        invariants.validateResultMatchesPayment(cashPayment, cashSuccess),
      ).not.toThrow();
      for (const changes of [
        { paymentId: 'PAY-002' },
        { saleId: 'SAL-002' },
        { checkoutId: 'CHK-002' },
        { method: 'CARD' as const },
        { requiredAmount: 1000 },
        { currency: 'USD' },
      ]) {
        expect(() =>
          invariants.validateResultMatchesPayment(cashPayment, {
            ...cashSuccess,
            ...changes,
          }),
        ).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.RESULT_PAYMENT_MISMATCH),
        );
      }
    });
    it('rejects an unknown result outcome', () => {
      expect(() =>
        invariants.validateResultOutcome(
          bad({ ...cashSuccess, outcome: 'PENDING' }),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_RESULT_OUTCOME),
      );
    });
    it('accepts consistent cash, card and unsuccessful results', () => {
      expect(() =>
        invariants.validateResultAmountConsistency(cashSuccess),
      ).not.toThrow();
      expect(() =>
        invariants.validateResultAmountConsistency(
          resultOf('CARD', { receivedAmount: 1210, appliedAmount: 1210 }),
        ),
      ).not.toThrow();
      expect(() =>
        invariants.validateResultAmountConsistency(
          resultOf('CARD', { outcome: 'UNCERTAIN', reason: 'X' }),
        ),
      ).not.toThrow();
    });
    it('PMH-06 rejects negative or fractional amounts', () => {
      expect(() =>
        invariants.validateResultAmountConsistency({
          ...cashSuccess,
          changeAmount: -1,
        }),
      ).toThrow(errorWith(PaymentMethodHandlerErrorCode.INVALID_RESULT_AMOUNT));
      expect(() =>
        invariants.validateResultAmountConsistency({
          ...cashSuccess,
          receivedAmount: 0.5,
        }),
      ).toThrow(errorWith(PaymentMethodHandlerErrorCode.INVALID_RESULT_AMOUNT));
    });
    it('PMH-07 / PMH-08 rejects inconsistent successful amounts', () => {
      expect(() =>
        invariants.validateResultAmountConsistency({
          ...cashSuccess,
          changeAmount: 700,
        }),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INCONSISTENT_RESULT_AMOUNTS),
      );
      expect(() =>
        invariants.validateResultAmountConsistency({
          ...cashSuccess,
          appliedAmount: 1000,
          changeAmount: 1000,
        }),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INCONSISTENT_RESULT_AMOUNTS),
      );
    });
    it('PMH-09 rejects change on a card result', () => {
      expect(() =>
        invariants.validateResultAmountConsistency(
          resultOf('CARD', {
            receivedAmount: 2000,
            appliedAmount: 1210,
            changeAmount: 790,
          }),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.CARD_CHANGE_NOT_ALLOWED),
      );
    });
    it.each(['FAILED', 'UNCERTAIN'] as const)(
      'PMH-10 rejects confirmed money on a %s result',
      (outcome) => {
        expect(() =>
          invariants.validateResultAmountConsistency(
            resultOf('CASH', {
              outcome,
              reason: 'X',
              receivedAmount: 1210,
              appliedAmount: 1210,
            }),
          ),
        ).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.UNCONFIRMED_RESULT_AMOUNT),
        );
      },
    );
    it('requires a null reason on success and a reason otherwise', () => {
      expect(() => invariants.validateResultReason(cashSuccess)).not.toThrow();
      expect(() =>
        invariants.validateResultReason({ ...cashSuccess, reason: 'X' }),
      ).toThrow(errorWith(PaymentMethodHandlerErrorCode.INVALID_RESULT_REASON));
      expect(() =>
        invariants.validateResultReason(
          resultOf('CARD', { outcome: 'FAILED', reason: null }),
        ),
      ).toThrow(errorWith(PaymentMethodHandlerErrorCode.INVALID_RESULT_REASON));
    });
  });
  describe('resolution', () => {
    it.each([
      'PENDING',
      'PROCESSING',
      'SUCCEEDED',
      'FAILED',
      'CANCELLED',
    ] as const)('rejects a %s payment for resolution', (status) => {
      const payment =
        status === 'SUCCEEDED'
          ? paymentWith('CASH', {
              status,
              receivedAmount: 1210,
              appliedAmount: 1210,
            })
          : paymentWith('CASH', { status });
      expect(() => invariants.validatePaymentIsUncertain(payment)).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_UNCERTAIN),
      );
    });
    it('accepts an UNCERTAIN payment', () => {
      expect(() =>
        invariants.validatePaymentIsUncertain(
          paymentWith('CASH', { status: 'UNCERTAIN' }),
        ),
      ).not.toThrow();
    });
  });
});
