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
import { PaymentMethodInvariantsServiceImpl } from '../../../payment-method-handler/services/payment-method-invariants/payment-method-invariants.implementation.service.js';
import { PaymentMethodResultNormalizationServiceImpl } from '../../../payment-method-handler/services/payment-method-result-normalization/payment-method-result-normalization.implementation.service.js';
import { PaymentMethodCashHandlingServiceImpl } from '../../../payment-method-handler/services/payment-method-cash-handling/payment-method-cash-handling.implementation.service.js';
import { PaymentMethodCardHandlingServiceImpl } from '../../../payment-method-handler/services/payment-method-card-handling/payment-method-card-handling.implementation.service.js';
import { PaymentMethodSelectionServiceImpl } from '../../../payment-method-handler/services/payment-method-selection/payment-method-selection.implementation.service.js';
import { PaymentMethodHandlerServiceImpl } from '../../../payment-method-handler/services/payment-method-handler.implementation.service.js';
import { PaymentMethodHandlerErrorCode } from '../../../payment-method-handler/types/payment-method-handler-error-code.enum.js';
import { CardExecutionEvidence } from '../../../payment-method-handler/types/card-execution-evidence.type.js';
import { CashExecutionEvidence } from '../../../payment-method-handler/types/cash-execution-evidence.type.js';
import { PaymentProcessorInvariantsServiceImpl } from '../../services/payment-processor-invariants/payment-processor-invariants.implementation.service.js';
import { PaymentProcessorOutcomeRoutingServiceImpl } from '../../services/payment-processor-outcome-routing/payment-processor-outcome-routing.implementation.service.js';
import { PaymentProcessorUncertaintyResolutionServiceImpl } from '../../services/payment-processor-uncertainty-resolution/payment-processor-uncertainty-resolution.implementation.service.js';
import { PaymentProcessorErrorCode } from '../../types/payment-processor-error-code.enum.js';
import { PaymentExecutionEvidence } from '../../types/payment-execution-evidence.type.js';
import { PaymentResolutionEvidence } from '../../types/payment-resolution-evidence.type.js';

describe('PaymentProcessorUncertaintyResolutionServiceImpl', () => {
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
  const uncertaintyResolution =
    new PaymentProcessorUncertaintyResolutionServiceImpl(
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
  /** New evidence about the original operation of PAY-001. */
  const resolutionOf = (
    inspectionEvidence: CardExecutionEvidence | CashExecutionEvidence,
    originalExecution: PaymentExecutionEvidence = cardExecution(cardUnknown()),
    paymentId = 'PAY-001',
  ): PaymentResolutionEvidence =>
    Object.freeze({ paymentId, originalExecution, inspectionEvidence });

  const uncertainCard = paymentOf('PAY-001', 'UNCERTAIN');
  const uncertainCash = paymentOf('PAY-001', 'UNCERTAIN', { method: 'CASH' });
  const resolve = (
    evidence: PaymentResolutionEvidence,
    payment: PaymentState = uncertainCard,
    paymentId = 'PAY-001',
  ) => uncertaintyResolution.resolvePayment(payment, { paymentId, evidence });

  describe('outcomes', () => {
    it('definitive collection confirmed: SUCCEEDED', () => {
      const result = resolve(resolutionOf(cardApproved()));
      expect(result.payment).toEqual(paymentOf('PAY-001', 'SUCCEEDED'));
      expect(result.resolved).toBe(true);
      expect(result.methodResult.outcome).toBe('SUCCEEDED');
    });
    it('definitive non-collection confirmed: FAILED', () => {
      const result = resolve(resolutionOf(cardDeclined('NOT_CHARGED')));
      expect(result.payment).toEqual(paymentOf('PAY-001', 'FAILED'));
      expect(result.resolved).toBe(true);
    });
    it('PPR-06: inconclusive evidence leaves the same UNCERTAIN payment', () => {
      const evidence = resolutionOf(cardUnknown('TERMINAL_OFFLINE'));
      const result = resolve(evidence);
      expect(result.payment).toBe(uncertainCard);
      expect(result.resolved).toBe(false);
      expect(result.methodResult).toMatchObject({
        outcome: 'UNCERTAIN',
        reason: 'TERMINAL_OFFLINE',
      });
      expect(result.evidence).toEqual(evidence);
    });
    it('PPR-04: a charge for another amount does not resolve it', () => {
      const result = resolve(resolutionOf(cardApproved(1000)));
      expect(result.payment).toBe(uncertainCard);
      expect(result.resolved).toBe(false);
    });
    it('cash: the original tender with its confirmed change', () => {
      const original = cashExecution(cashUnknown());
      const result = resolve(
        resolutionOf(cashCompleted(), original),
        uncertainCash,
      );
      expect(result.payment).toMatchObject({
        status: 'SUCCEEDED',
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
      });
    });
    it('cash: confirmed non-collection', () => {
      const original = cashExecution(cashUnknown());
      expect(
        resolve(resolutionOf(cashNotCollected(), original), uncertainCash)
          .payment.status,
      ).toBe('FAILED');
    });
  });

  describe('evidence', () => {
    it('PPR-07, PPR-08: preserves the original and resolution evidence, frozen', () => {
      const evidence = resolutionOf(cardApproved());
      const result = resolve(evidence);
      expect(result.evidence).toEqual(evidence);
      expect(result.evidence.originalExecution).toEqual(
        cardExecution(cardUnknown()),
      );
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.evidence.originalExecution)).toBe(true);
      expect(Object.isFrozen(result.evidence.inspectionEvidence)).toBe(true);
    });
    it('never modifies the payment', () => {
      resolve(resolutionOf(cardApproved()));
      expect(uncertainCard.status).toBe('UNCERTAIN');
    });
  });

  describe('rejections', () => {
    it('PPR-02: resolution evidence of another attempt', () => {
      expect(() =>
        resolve(resolutionOf(cardApproved(), undefined, 'PAY-002')),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.RESOLUTION_PAYMENT_MISMATCH),
      );
    });
    it('PPR-02: inspection evidence of another attempt', () => {
      expect(() =>
        resolve(resolutionOf(cardApproved(1210, 'EUR', 'PAY-002'))),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.EVIDENCE_PAYMENT_MISMATCH),
      );
    });
    it('PPR-02: an original execution of another attempt', () => {
      expect(() =>
        resolve(
          resolutionOf(cardApproved(), cardExecution(cardUnknown(), 'PAY-002')),
        ),
      ).toThrow(errorWith(PaymentMethodHandlerErrorCode.PAYMENT_ID_MISMATCH));
    });
    it('PPR-02: an original execution that did not leave it unknown', () => {
      expect(() =>
        resolve(resolutionOf(cardApproved(), cardExecution(cardDeclined()))),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.ORIGINAL_EXECUTION_NOT_UNCERTAIN),
      );
    });
    it('PPR-03: resolution that attempts another charge is forbidden', () => {
      expect(() =>
        resolve(
          bad({
            ...resolutionOf(cardApproved()),
            command: { paymentId: 'PAY-001' },
          }),
        ),
      ).toThrow(
        errorWith(
          PaymentProcessorErrorCode.UNEXPECTED_RESOLUTION_EVIDENCE_PROPERTY,
        ),
      );
    });
    it('inspection evidence of another method', () => {
      expect(() => resolve(resolutionOf(cashCompleted()))).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.UNKNOWN_EXECUTION_OUTCOME),
      );
    });
    it.each(['SUCCEEDED', 'FAILED', 'CANCELLED'] as const)(
      'PPR-09: resolving a %s payment',
      (status) => {
        expect(() =>
          resolve(resolutionOf(cardApproved()), paymentOf('PAY-001', status)),
        ).toThrow(
          errorWith(PaymentProcessorErrorCode.PAYMENT_ALREADY_TERMINAL),
        );
      },
    );
    it.each(['PENDING', 'PROCESSING'] as const)(
      'PPR-01: resolving a %s payment',
      (status) => {
        expect(() =>
          resolve(resolutionOf(cardApproved()), paymentOf('PAY-001', status)),
        ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_NOT_UNCERTAIN));
      },
    );
    it('a command for another payment', () => {
      expect(() =>
        resolve(resolutionOf(cardApproved()), uncertainCard, 'PAY-002'),
      ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_ID_MISMATCH));
    });
    it('malformed evidence', () => {
      expect(() => resolve(bad(null))).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_RESOLUTION_EVIDENCE),
      );
      expect(() =>
        resolve(
          bad({ paymentId: 'PAY-001', inspectionEvidence: cardApproved() }),
        ),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_ORIGINAL_EXECUTION),
      );
      expect(() =>
        resolve(
          bad({
            paymentId: 'PAY-001',
            originalExecution: cardExecution(cardUnknown()),
          }),
        ),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_INSPECTION_EVIDENCE),
      );
    });
  });
});
