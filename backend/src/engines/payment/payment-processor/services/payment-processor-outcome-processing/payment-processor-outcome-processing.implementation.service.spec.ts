import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../../seles/sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateCreationServiceImpl } from '../../../../seles/sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../../seles/sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../../seles/sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../../seles/sale-state/services/sale-state.implementation.service.js';
import { SalePricingInvariantsServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingLineTotalServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-line-total/sale-pricing-line-total.implementation.service.js';
import { SalePricingSaleTotalServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-sale-total/sale-pricing-sale-total.implementation.service.js';
import { SalePricingTotalQuantityServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-total-quantity/sale-pricing-total-quantity.implementation.service.js';
import { SalePricingDistinctProductsServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-distinct-products/sale-pricing-distinct-products.implementation.service.js';
import { SalePricingSummaryServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-summary/sale-pricing-summary.implementation.service.js';
import { SalePricingCalculatorServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-calculator.implementation.service.js';
import { CheckoutStateInvariantsServiceImpl } from '../../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStateInvariantsServiceImpl } from '../../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from '../../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentLifecycleInvariantsServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleTransitionServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';
import { PaymentLifecycleProcessingStartServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-processing-start/payment-lifecycle-processing-start.implementation.service.js';
import { PaymentLifecycleSuccessServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-success/payment-lifecycle-success.implementation.service.js';
import { PaymentLifecycleFailureServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-failure/payment-lifecycle-failure.implementation.service.js';
import { PaymentLifecycleUncertaintyServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.implementation.service.js';
import { PaymentLifecycleCancellationServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-cancellation/payment-lifecycle-cancellation.implementation.service.js';
import { PaymentLifecycleEligibilityServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-eligibility/payment-lifecycle-eligibility.implementation.service.js';
import { PaymentLifecycleManagerServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-manager.implementation.service.js';
import { PaymentManagerInvariantsServiceImpl } from '../../../payment-manager/services/payment-manager-invariants/payment-manager-invariants.implementation.service.js';
import { PaymentIdValidationServiceImpl } from '../../../payment-manager/services/payment-id-validation/payment-id-validation.implementation.service.js';
import { PaymentCheckoutEligibilityServiceImpl } from '../../../payment-manager/services/payment-checkout-eligibility/payment-checkout-eligibility.implementation.service.js';
import { PaymentAttemptValidationServiceImpl } from '../../../payment-manager/services/payment-attempt-validation/payment-attempt-validation.implementation.service.js';
import { PaymentRetrievalServiceImpl } from '../../../payment-manager/services/payment-retrieval/payment-retrieval.implementation.service.js';
import { PaymentCreationServiceImpl } from '../../../payment-manager/services/payment-creation/payment-creation.implementation.service.js';
import { PaymentManagerServiceImpl } from '../../../payment-manager/services/payment-manager.implementation.service.js';
import { PaymentManagerErrorCode } from '../../../payment-manager/types/payment-manager-error-code.enum.js';
import { PaymentMethodInvariantsServiceImpl } from '../../../payment-method-handler/services/payment-method-invariants/payment-method-invariants.implementation.service.js';
import { PaymentMethodResultNormalizationServiceImpl } from '../../../payment-method-handler/services/payment-method-result-normalization/payment-method-result-normalization.implementation.service.js';
import { PaymentMethodCashHandlingServiceImpl } from '../../../payment-method-handler/services/payment-method-cash-handling/payment-method-cash-handling.implementation.service.js';
import { PaymentMethodCardHandlingServiceImpl } from '../../../payment-method-handler/services/payment-method-card-handling/payment-method-card-handling.implementation.service.js';
import { PaymentMethodSelectionServiceImpl } from '../../../payment-method-handler/services/payment-method-selection/payment-method-selection.implementation.service.js';
import { PaymentMethodHandlerServiceImpl } from '../../../payment-method-handler/services/payment-method-handler.implementation.service.js';
import { PaymentMethodHandlerErrorCode } from '../../../payment-method-handler/types/payment-method-handler-error-code.enum.js';
import { PaymentMethodResultReason } from '../../../payment-method-handler/types/payment-method-result-reason.enum.js';
import { CardExecutionEvidence } from '../../../payment-method-handler/types/card-execution-evidence.type.js';
import { CashExecutionEvidence } from '../../../payment-method-handler/types/cash-execution-evidence.type.js';
import { PaymentProcessorInvariantsServiceImpl } from '../../services/payment-processor-invariants/payment-processor-invariants.implementation.service.js';
import { PaymentProcessorOutcomeRoutingServiceImpl } from '../../services/payment-processor-outcome-routing/payment-processor-outcome-routing.implementation.service.js';
import { PaymentProcessorOutcomeProcessingServiceImpl } from '../../services/payment-processor-outcome-processing/payment-processor-outcome-processing.implementation.service.js';
import { PaymentProcessorErrorCode } from '../../types/payment-processor-error-code.enum.js';
import { PaymentExecutionEvidence } from '../../types/payment-execution-evidence.type.js';

describe('PaymentProcessorOutcomeProcessingServiceImpl', () => {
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
  // Sale State
  const saleInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    saleInvariants,
    new SaleStateCreationServiceImpl(saleInvariants),
    new SaleStateIdentityServiceImpl(saleInvariants),
    new SaleStateTotalsServiceImpl(saleInvariants),
  );
  // Sale Pricing Calculator
  const pricingInvariants = new SalePricingInvariantsServiceImpl(saleState);
  const salePricing = new SalePricingCalculatorServiceImpl(
    new SalePricingLineTotalServiceImpl(pricingInvariants),
    new SalePricingSaleTotalServiceImpl(pricingInvariants),
    new SalePricingTotalQuantityServiceImpl(pricingInvariants),
    new SalePricingDistinctProductsServiceImpl(pricingInvariants),
    new SalePricingSummaryServiceImpl(pricingInvariants),
  );
  // Checkout State
  const checkoutStateInvariants = new CheckoutStateInvariantsServiceImpl();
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
  const lifecycleInvariants = new PaymentLifecycleInvariantsServiceImpl(
    paymentState,
    paymentAmountValidator,
  );
  const lifecycleTransition = new PaymentLifecycleTransitionServiceImpl(
    lifecycleInvariants,
    new PaymentStateTransitionServiceImpl(paymentStateInvariants),
  );
  const lifecycleResultValidation =
    new PaymentLifecycleResultValidationServiceImpl(lifecycleInvariants);
  const paymentLifecycle = new PaymentLifecycleManagerServiceImpl(
    new PaymentLifecycleProcessingStartServiceImpl(lifecycleTransition),
    new PaymentLifecycleSuccessServiceImpl(
      lifecycleTransition,
      lifecycleResultValidation,
    ),
    new PaymentLifecycleFailureServiceImpl(
      lifecycleTransition,
      lifecycleResultValidation,
    ),
    new PaymentLifecycleUncertaintyServiceImpl(
      lifecycleTransition,
      lifecycleResultValidation,
    ),
    new PaymentLifecycleCancellationServiceImpl(lifecycleTransition),
    new PaymentLifecycleEligibilityServiceImpl(lifecycleInvariants),
  );
  // Payment Manager
  const managerInvariants = new PaymentManagerInvariantsServiceImpl(
    paymentState,
    saleState,
    checkoutStateInvariants,
    salePricing,
    paymentLifecycle,
  );
  const managerCheckoutEligibility = new PaymentCheckoutEligibilityServiceImpl(
    managerInvariants,
  );
  const managerAttemptValidation = new PaymentAttemptValidationServiceImpl(
    managerInvariants,
  );
  const paymentManager = new PaymentManagerServiceImpl(
    new PaymentCreationServiceImpl(
      managerInvariants,
      managerCheckoutEligibility,
      new PaymentIdValidationServiceImpl(managerInvariants),
      managerAttemptValidation,
      paymentState,
    ),
    new PaymentRetrievalServiceImpl(managerInvariants),
    managerCheckoutEligibility,
    managerAttemptValidation,
  );
  // Payment Method Handler
  const handlerInvariants = new PaymentMethodInvariantsServiceImpl(
    paymentState,
    paymentAmountValidator,
  );
  const handlerNormalization = new PaymentMethodResultNormalizationServiceImpl(
    handlerInvariants,
  );
  const cashHandling = new PaymentMethodCashHandlingServiceImpl(
    handlerInvariants,
    handlerNormalization,
    paymentAmountValidator,
  );
  const cardHandling = new PaymentMethodCardHandlingServiceImpl(
    handlerInvariants,
    handlerNormalization,
  );
  const paymentMethodHandler = new PaymentMethodHandlerServiceImpl(
    new PaymentMethodSelectionServiceImpl(
      handlerInvariants,
      cashHandling,
      cardHandling,
    ),
    cashHandling,
    cardHandling,
  );
  // Payment Processor
  const invariants = new PaymentProcessorInvariantsServiceImpl(
    paymentState,
    paymentManager,
    paymentLifecycle,
    checkoutStateInvariants,
  );
  const outcomeRouting = new PaymentProcessorOutcomeRoutingServiceImpl(
    invariants,
    paymentLifecycle,
  );
  const outcomeProcessing = new PaymentProcessorOutcomeProcessingServiceImpl(
    invariants,
    paymentMethodHandler,
    outcomeRouting,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  /** An attempt of CHK-001 for 1210; a SUCCEEDED one has it applied. */
  const paymentOf = (
    paymentId: string,
    status: PaymentStatus,
    changes: Partial<PaymentState> = {},
  ): PaymentState => {
    const required = changes.requiredAmount ?? 1210;
    const confirmed = status === 'SUCCEEDED' ? required : 0;
    return Object.freeze({
      paymentId,
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CARD' as PaymentMethod,
      currency: 'EUR',
      requiredAmount: required,
      receivedAmount: confirmed,
      appliedAmount: confirmed,
      changeAmount: 0,
      status,
      ...changes,
    });
  };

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
  const cardDeclined = (
    reason = 'CARD_DECLINED',
    paymentId = 'PAY-001',
  ): CardExecutionEvidence =>
    Object.freeze({ paymentId, outcome: 'DECLINED' as const, reason });
  const cardUnknown = (
    reason = 'PAYMENT_RESPONSE_TIMEOUT',
    paymentId = 'PAY-001',
  ): CardExecutionEvidence =>
    Object.freeze({ paymentId, outcome: 'UNKNOWN' as const, reason });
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
  const cashNotCollected = (paymentId = 'PAY-001'): CashExecutionEvidence =>
    Object.freeze({ paymentId, outcome: 'NOT_COLLECTED' as const });
  const cashUnknown = (paymentId = 'PAY-001'): CashExecutionEvidence =>
    Object.freeze({ paymentId, outcome: 'UNKNOWN' as const });

  /** A card operation of the attempt and the evidence it produced. */
  const cardExecution = (
    evidence: CardExecutionEvidence,
    paymentId = 'PAY-001',
  ): PaymentExecutionEvidence =>
    Object.freeze({
      method: 'CARD' as const,
      command: Object.freeze({ paymentId }),
      evidence,
    });
  /** A cash operation: the tender and the cashier's confirmation. */
  const cashExecution = (
    evidence: CashExecutionEvidence,
    tenderedAmount = 2000,
    paymentId = 'PAY-001',
  ): PaymentExecutionEvidence =>
    Object.freeze({
      method: 'CASH' as const,
      command: Object.freeze({ paymentId, tenderedAmount }),
      evidence,
    });

  const processingCard = paymentOf('PAY-001', 'PROCESSING');
  const processingCash = paymentOf('PAY-001', 'PROCESSING', { method: 'CASH' });
  const process = (
    payment: PaymentState,
    evidence: PaymentExecutionEvidence,
    paymentId = 'PAY-001',
  ) =>
    outcomeProcessing.processPaymentOutcome(payment, { paymentId, evidence });

  describe('outcomes', () => {
    it('confirmed exact card collection: SUCCEEDED', () => {
      const result = process(processingCard, cardExecution(cardApproved()));
      expect(result.payment).toEqual(paymentOf('PAY-001', 'SUCCEEDED'));
      expect(result.methodResult).toMatchObject({
        outcome: 'SUCCEEDED',
        appliedAmount: 1210,
        reason: null,
      });
    });
    it('EUR 20.00 cash for EUR 12.10: SUCCEEDED, 12.10 applied, 7.90 change', () => {
      const result = process(processingCash, cashExecution(cashCompleted()));
      expect(result.payment).toEqual({
        paymentId: 'PAY-001',
        saleId: 'SAL-001',
        checkoutId: 'CHK-001',
        method: 'CASH',
        currency: 'EUR',
        requiredAmount: 1210,
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
        status: 'SUCCEEDED',
      });
    });
    it('definitive card decline: FAILED', () => {
      const result = process(processingCard, cardExecution(cardDeclined()));
      expect(result.payment.status).toBe('FAILED');
      expect(result.methodResult.reason).toBe('CARD_DECLINED');
    });
    it('cash not collected: FAILED', () => {
      expect(
        process(processingCash, cashExecution(cashNotCollected())).payment
          .status,
      ).toBe('FAILED');
    });
    it('lost terminal response: UNCERTAIN', () => {
      expect(
        process(processingCard, cardExecution(cardUnknown())).payment.status,
      ).toBe('UNCERTAIN');
    });
    it('incorrect external charge: UNCERTAIN, never FAILED', () => {
      const result = process(processingCard, cardExecution(cardApproved(1000)));
      expect(result.payment.status).toBe('UNCERTAIN');
      expect(result.methodResult.reason).toBe(
        PaymentMethodResultReason.CARD_CHARGE_AMOUNT_MISMATCH,
      );
    });
    it('unconfirmed cash change after collection: UNCERTAIN', () => {
      const result = process(
        processingCash,
        cashExecution(cashCompleted(2000, 0)),
      );
      expect(result.payment.status).toBe('UNCERTAIN');
      expect(result.methodResult.reason).toBe(
        PaymentMethodResultReason.CASH_CHANGE_MISMATCH,
      );
    });
    it('cash outcome unknown: UNCERTAIN', () => {
      expect(
        process(processingCash, cashExecution(cashUnknown())).payment.status,
      ).toBe('UNCERTAIN');
    });
  });

  describe('evidence', () => {
    it('PPI-11: keeps the original evidence beside the normalized result', () => {
      const evidence = cardExecution(cardApproved(1000));
      const result = process(processingCard, evidence);
      expect(result.methodResult.appliedAmount).toBe(0);
      expect(result.evidence).toEqual(evidence);
    });
    it('returns a deeply frozen result without freezing the caller objects', () => {
      const evidence = {
        method: 'CARD' as const,
        command: { paymentId: 'PAY-001' },
        evidence: {
          paymentId: 'PAY-001',
          outcome: 'DECLINED' as const,
          reason: 'X',
        },
      };
      const result = process(processingCard, evidence);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.payment)).toBe(true);
      expect(Object.isFrozen(result.methodResult)).toBe(true);
      expect(Object.isFrozen(result.evidence)).toBe(true);
      expect(Object.isFrozen(result.evidence.evidence)).toBe(true);
      expect(Object.isFrozen(evidence)).toBe(false);
      expect(Object.isFrozen(evidence.evidence)).toBe(false);
    });
    it('never modifies the payment', () => {
      process(processingCard, cardExecution(cardApproved()));
      expect(processingCard.status).toBe('PROCESSING');
    });
  });

  describe('rejections', () => {
    it('evidence of another payment', () => {
      expect(() =>
        process(
          processingCard,
          cardExecution(cardApproved(1210, 'EUR', 'PAY-002')),
        ),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.EVIDENCE_PAYMENT_MISMATCH),
      );
      expect(() =>
        process(processingCard, cardExecution(cardApproved(), 'PAY-002')),
      ).toThrow(errorWith(PaymentMethodHandlerErrorCode.PAYMENT_ID_MISMATCH));
    });
    it('evidence of another method', () => {
      expect(() =>
        process(processingCard, cashExecution(cashCompleted())),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.PAYMENT_METHOD_MISMATCH),
      );
    });
    it('a caller-declared success is not evidence', () => {
      expect(() => process(processingCard, bad({ success: true }))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNEXPECTED_INPUT_PROPERTY),
      );
    });
    it('insufficient cash confirmed as successful', () => {
      expect(() =>
        process(processingCash, cashExecution(cashCompleted(1000, 0), 1000)),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INSUFFICIENT_TENDERED_AMOUNT),
      );
    });
    it.each(['SUCCEEDED', 'FAILED', 'CANCELLED'] as const)(
      'duplicate outcome processing on a %s payment',
      (status) => {
        expect(() =>
          process(paymentOf('PAY-001', status), cardExecution(cardApproved())),
        ).toThrow(
          errorWith(PaymentProcessorErrorCode.PAYMENT_ALREADY_TERMINAL),
        );
      },
    );
    it.each(['PENDING', 'UNCERTAIN'] as const)('a %s payment', (status) => {
      expect(() =>
        process(paymentOf('PAY-001', status), cardExecution(cardApproved())),
      ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_NOT_PROCESSING));
    });
    it('a command for another payment', () => {
      expect(() =>
        process(processingCard, cardExecution(cardApproved()), 'PAY-002'),
      ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_ID_MISMATCH));
    });
    it('a malformed command', () => {
      expect(() =>
        outcomeProcessing.processPaymentOutcome(processingCard, bad(undefined)),
      ).toThrow(errorWith(PaymentProcessorErrorCode.INVALID_PAYMENT_COMMAND));
      expect(() =>
        outcomeProcessing.processPaymentOutcome(
          processingCard,
          bad({ paymentId: 'PAY-001' }),
        ),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_EXECUTION_EVIDENCE),
      );
      expect(() =>
        outcomeProcessing.processPaymentOutcome(
          processingCard,
          bad({
            paymentId: 'PAY-001',
            evidence: cardExecution(cardApproved()),
            status: 'SUCCEEDED',
          }),
        ),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.UNEXPECTED_COMMAND_PROPERTY),
      );
    });
  });

  it('technical failure after possible collection: retry remains blocked', () => {
    expect(() =>
      process(
        processingCard,
        cardExecution(bad({ paymentId: 'PAY-001', outcome: 'APPROVED' })),
      ),
    ).toThrow(errorWith(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_AMOUNT));
    // The rejected attempt is still PROCESSING, so still unresolved.
    expect(() =>
      paymentManager.assertPaymentAttemptAllowed('CHK-001', [processingCard]),
    ).toThrow(errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT));
  });
});
