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
import { PaymentMethodInvariantsServiceImpl } from '../payment-method-invariants/payment-method-invariants.implementation.service.js';
import { PaymentMethodResultNormalizationServiceImpl } from '../payment-method-result-normalization/payment-method-result-normalization.implementation.service.js';
import { PaymentMethodCashHandlingServiceImpl } from '../payment-method-cash-handling/payment-method-cash-handling.implementation.service.js';
import { PaymentMethodCardHandlingServiceImpl } from '../payment-method-card-handling/payment-method-card-handling.implementation.service.js';
import { PaymentMethodSelectionServiceImpl } from '../payment-method-selection/payment-method-selection.implementation.service.js';

describe('PaymentMethodSelectionServiceImpl', () => {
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
  const cardHandling = new PaymentMethodCardHandlingServiceImpl(
    invariants,
    normalization,
  );
  const selection = new PaymentMethodSelectionServiceImpl(
    invariants,
    cashHandling,
    cardHandling,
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

  const cashInput: PaymentMethodInput = Object.freeze({
    method: 'CASH' as const,
    command: cashCommand(),
    evidence: cashCompleted(),
  });
  const cardInput: PaymentMethodInput = Object.freeze({
    method: 'CARD' as const,
    command: cardCommand(),
    evidence: cardApproved(),
  });

  it('selects the cash handler for a CASH payment', () => {
    expect(selection.handlePaymentMethod(cashPayment, cashInput)).toEqual(
      cashHandling.handleCashPayment(
        cashPayment,
        cashInput.command,
        cashInput.evidence,
      ),
    );
  });
  it('selects the card handler for a CARD payment', () => {
    expect(selection.handlePaymentMethod(cardPayment, cardInput)).toEqual(
      resultOf('CARD', { receivedAmount: 1210, appliedAmount: 1210 }),
    );
  });
  it("rejects a method that differs from the payment's", () => {
    expect(() => selection.handlePaymentMethod(cashPayment, cardInput)).toThrow(
      errorWith(PaymentMethodHandlerErrorCode.PAYMENT_METHOD_MISMATCH),
    );
    expect(() => selection.handlePaymentMethod(cardPayment, cashInput)).toThrow(
      errorWith(PaymentMethodHandlerErrorCode.PAYMENT_METHOD_MISMATCH),
    );
  });
  it('rejects an unsupported method', () => {
    expect(() =>
      selection.handlePaymentMethod(
        cashPayment,
        bad({ ...cashInput, method: 'VOUCHER' }),
      ),
    ).toThrow(
      errorWith(PaymentMethodHandlerErrorCode.UNSUPPORTED_PAYMENT_METHOD),
    );
  });
  it('rejects a missing input or unexpected properties', () => {
    expect(() => selection.handlePaymentMethod(cashPayment, bad(null))).toThrow(
      errorWith(PaymentMethodHandlerErrorCode.INVALID_PAYMENT_METHOD_INPUT),
    );
    expect(() =>
      selection.handlePaymentMethod(
        cashPayment,
        bad({ ...cashInput, outcome: 'SUCCEEDED' }),
      ),
    ).toThrow(
      errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_INPUT_PROPERTY),
    );
  });
  it('rejects an invalid payment', () => {
    expect(() =>
      selection.handlePaymentMethod(
        paymentWith('CASH', { method: bad('VOUCHER') }),
        cashInput,
      ),
    ).toThrow(errorWith(PaymentStateErrorCode.INVALID_PAYMENT_METHOD));
  });
  it('passes on the handler rules', () => {
    expect(() =>
      selection.handlePaymentMethod(cashPayment, {
        ...cashInput,
        command: cashCommand(1000),
      }),
    ).toThrow(
      errorWith(PaymentMethodHandlerErrorCode.INSUFFICIENT_TENDERED_AMOUNT),
    );
  });
  describe('resolvePaymentMethod', () => {
    it('resolves with the payment method handler', () => {
      expect(
        selection.resolvePaymentMethod(
          paymentWith('CASH', { status: 'UNCERTAIN' }),
          cashInput,
        ),
      ).toMatchObject({ method: 'CASH', outcome: 'SUCCEEDED' });
      expect(
        selection.resolvePaymentMethod(
          paymentWith('CARD', { status: 'UNCERTAIN' }),
          cardInput,
        ),
      ).toMatchObject({ method: 'CARD', outcome: 'SUCCEEDED' });
    });
    it('rejects an input for another method', () => {
      expect(() =>
        selection.resolvePaymentMethod(
          paymentWith('CARD', { status: 'UNCERTAIN' }),
          cashInput,
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_METHOD_MISMATCH),
      );
    });
    it('only resolves an UNCERTAIN payment', () => {
      expect(() =>
        selection.resolvePaymentMethod(cashPayment, cashInput),
      ).toThrow(errorWith(PaymentMethodHandlerErrorCode.PAYMENT_NOT_UNCERTAIN));
    });
  });
});
