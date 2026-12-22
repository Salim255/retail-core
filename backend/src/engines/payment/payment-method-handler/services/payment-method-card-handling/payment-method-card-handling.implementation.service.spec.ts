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
import { PaymentStateInvariantsServiceImpl } from '../../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { CashExecutionEvidence } from '../../types/cash-execution-evidence.type.js';
import { CardPaymentCommand } from '../../types/card-payment-command.type.js';
import { CardExecutionEvidence } from '../../types/card-execution-evidence.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import { PaymentMethodHandlerErrorCode } from '../../types/payment-method-handler-error-code.enum.js';
import { PaymentMethodResultReason } from '../../types/payment-method-result-reason.enum.js';
import { PaymentMethodInvariantsServiceImpl } from '../payment-method-invariants/payment-method-invariants.implementation.service.js';
import { PaymentMethodResultNormalizationServiceImpl } from '../payment-method-result-normalization/payment-method-result-normalization.implementation.service.js';
import { PaymentMethodCardHandlingServiceImpl } from '../payment-method-card-handling/payment-method-card-handling.implementation.service.js';

describe('PaymentMethodCardHandlingServiceImpl', () => {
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
  const cardHandling = new PaymentMethodCardHandlingServiceImpl(
    invariants,
    normalization,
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
  const cardUnknown = (
    reason = 'PAYMENT_RESPONSE_TIMEOUT',
  ): CardExecutionEvidence =>
    Object.freeze({
      paymentId: 'PAY-001',
      outcome: 'UNKNOWN' as const,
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

  const handle = (
    payment: PaymentState = cardPayment,
    command: CardPaymentCommand = cardCommand(),
    evidence: CardExecutionEvidence = cardApproved(),
  ) => cardHandling.handleCardPayment(payment, command, evidence);

  describe('outcomes', () => {
    it('approved for exactly EUR 12.10: SUCCEEDED, no change', () => {
      expect(handle()).toEqual(
        resultOf('CARD', { receivedAmount: 1210, appliedAmount: 1210 }),
      );
    });
    it('declined: FAILED with the decline reason', () => {
      expect(handle(cardPayment, cardCommand(), cardDeclined())).toEqual(
        resultOf('CARD', { outcome: 'FAILED', reason: 'CARD_DECLINED' }),
      );
    });
    it('communication failure: UNCERTAIN with zero confirmed money', () => {
      expect(handle(cardPayment, cardCommand(), cardUnknown())).toEqual(
        resultOf('CARD', {
          outcome: 'UNCERTAIN',
          reason: 'PAYMENT_RESPONSE_TIMEOUT',
        }),
      );
    });
    it.each([1000, 2000, 0])(
      'approved for %s instead of 1210: UNCERTAIN, never FAILED',
      (charged) => {
        expect(
          handle(cardPayment, cardCommand(), cardApproved(charged)),
        ).toEqual(
          resultOf('CARD', {
            outcome: 'UNCERTAIN',
            reason: PaymentMethodResultReason.CARD_CHARGE_AMOUNT_MISMATCH,
          }),
        );
      },
    );
    it('approved in another currency: UNCERTAIN', () => {
      expect(
        handle(cardPayment, cardCommand(), cardApproved(1210, 'USD')),
      ).toEqual(
        resultOf('CARD', {
          outcome: 'UNCERTAIN',
          reason: PaymentMethodResultReason.CARD_CHARGE_CURRENCY_MISMATCH,
        }),
      );
    });
    it('derives the charge from the payment, whatever it requires', () => {
      const big = paymentWith('CARD', { requiredAmount: 5099 });
      expect(handle(big, cardCommand(), cardApproved(5099))).toMatchObject({
        outcome: 'SUCCEEDED',
        receivedAmount: 5099,
        appliedAmount: 5099,
        changeAmount: 0,
      });
    });
    it('returns a frozen result and leaves its inputs untouched', () => {
      const evidence = cardApproved();
      const before = JSON.stringify([cardPayment, evidence]);
      expect(
        Object.isFrozen(handle(cardPayment, cardCommand(), evidence)),
      ).toBe(true);
      expect(JSON.stringify([cardPayment, evidence])).toBe(before);
    });
  });

  describe('rejected', () => {
    it('a command carrying an amount or card details', () => {
      for (const extra of [
        { amount: 1210 },
        { cardNumber: '4111111111111111', cvv: '123' },
      ]) {
        expect(() =>
          handle(cardPayment, bad({ ...cardCommand(), ...extra })),
        ).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_COMMAND_PROPERTY),
        );
      }
    });
    it('a command for another payment', () => {
      expect(() => handle(cardPayment, cardCommand('PAY-002'))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_ID_MISMATCH),
      );
    });
    it('a CASH payment', () => {
      expect(() => handle(cashPayment)).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_METHOD_MISMATCH),
      );
    });
    it.each(['PENDING', 'UNCERTAIN', 'FAILED', 'CANCELLED'] as const)(
      'a %s payment',
      (status) => {
        expect(() => handle(paymentWith('CARD', { status }))).toThrow(
          errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_PROCESSING),
        );
      },
    );
    it('a SUCCEEDED payment', () => {
      expect(() => handle(succeeded(cardPayment))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_PROCESSING),
      );
    });
    it('evidence of another payment', () => {
      expect(() =>
        handle(
          cardPayment,
          cardCommand(),
          cardApproved(1210, 'EUR', 'PAY-002'),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.EVIDENCE_PAYMENT_MISMATCH),
      );
    });
    it('approved evidence with an invalid amount or currency', () => {
      expect(() =>
        handle(cardPayment, cardCommand(), cardApproved(12.1)),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_AMOUNT),
      );
      expect(() =>
        handle(cardPayment, cardCommand(), cardApproved(1210, '')),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_CURRENCY),
      );
    });
    it('a decline or unknown outcome without a reason', () => {
      expect(() =>
        handle(cardPayment, cardCommand(), cardDeclined(' ')),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_REASON),
      );
      expect(() => handle(cardPayment, cardCommand(), cardUnknown(''))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_REASON),
      );
    });
    it('cash evidence given to the card handler', () => {
      expect(() =>
        handle(cardPayment, cardCommand(), bad(cashCompleted())),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNKNOWN_EXECUTION_OUTCOME),
      );
    });
    it('a declined outcome that claims a charge', () => {
      expect(() =>
        handle(
          cardPayment,
          cardCommand(),
          bad({ ...cardDeclined(), chargedAmount: 1210 }),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_EVIDENCE_PROPERTY),
      );
    });
  });
  describe('resolveCardPayment: the original charge of an UNCERTAIN payment', () => {
    const uncertain = paymentWith('CARD', { status: 'UNCERTAIN' });
    const resolve = (
      evidence: CardExecutionEvidence,
      payment: PaymentState = uncertain,
    ) => cardHandling.resolveCardPayment(payment, cardCommand(), evidence);

    it('collection confirmed: SUCCEEDED for exactly the required amount', () => {
      expect(resolve(cardApproved())).toEqual(
        resultOf('CARD', {
          outcome: 'SUCCEEDED',
          receivedAmount: 1210,
          appliedAmount: 1210,
          changeAmount: 0,
          reason: null,
        }),
      );
    });
    it('non-collection confirmed: FAILED', () => {
      expect(resolve(cardDeclined('NOT_CHARGED'))).toMatchObject({
        outcome: 'FAILED',
        reason: 'NOT_CHARGED',
      });
    });
    it('still unknown: UNCERTAIN', () => {
      expect(resolve(cardUnknown())).toMatchObject({ outcome: 'UNCERTAIN' });
    });
    it('a charge for another amount stays UNCERTAIN', () => {
      expect(resolve(cardApproved(1000))).toMatchObject({
        outcome: 'UNCERTAIN',
      });
    });
    it('rejects a payment that is not UNCERTAIN', () => {
      expect(() => resolve(cardApproved(), cardPayment)).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_UNCERTAIN),
      );
      expect(() => resolve(cardApproved(), succeeded(cardPayment))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_UNCERTAIN),
      );
    });
    it('rejects evidence about another payment', () => {
      expect(() => resolve(cardApproved(1210, 'EUR', 'PAY-002'))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.EVIDENCE_PAYMENT_MISMATCH),
      );
    });
  });
});
