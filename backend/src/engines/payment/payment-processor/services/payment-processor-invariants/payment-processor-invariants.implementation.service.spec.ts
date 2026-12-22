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
import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { CheckoutStateErrorCode } from '../../../../seles/checkout-manager/types/checkout-state-error-code.enum.js';
import { CheckoutStateInvariantsServiceImpl } from '../../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStateErrorCode } from '../../../payment-state/types/payment-state-error-code.enum.js';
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
import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { CardExecutionEvidence } from '../../../payment-method-handler/types/card-execution-evidence.type.js';
import { CashExecutionEvidence } from '../../../payment-method-handler/types/cash-execution-evidence.type.js';
import { PaymentProcessorInvariantsServiceImpl } from '../../services/payment-processor-invariants/payment-processor-invariants.implementation.service.js';
import { PaymentProcessorErrorCode } from '../../types/payment-processor-error-code.enum.js';
import { PaymentExecutionEvidence } from '../../types/payment-execution-evidence.type.js';
import { PaymentResolutionEvidence } from '../../types/payment-resolution-evidence.type.js';
import { CheckoutPaymentCondition } from '../../types/checkout-payment-condition.type.js';

describe('PaymentProcessorInvariantsServiceImpl', () => {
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
  // Payment Processor
  const invariants = new PaymentProcessorInvariantsServiceImpl(
    paymentState,
    paymentManager,
    paymentLifecycle,
    checkoutStateInvariants,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  /** CHK-001 for SAL-001, PREPARED, EUR 12.10 (1210), unless changed. */
  const checkoutWith = (changes: Partial<CheckoutState> = {}): CheckoutState =>
    Object.freeze({
      checkoutId: 'CHK-001',
      saleId: 'SAL-001',
      locationId: 'ST-001',
      currency: 'EUR',
      requiredAmount: 1210,
      status: 'PREPARED' as const,
      reservations: Object.freeze([
        Object.freeze({
          reservationId: 'RES-001',
          saleItemId: 'ITEM-1',
          productId: 'MILK',
          locationId: 'ST-001',
          quantity: 2,
        }),
        Object.freeze({
          reservationId: 'RES-002',
          saleItemId: 'ITEM-2',
          productId: 'BREAD',
          locationId: 'ST-001',
          quantity: 3,
        }),
        Object.freeze({
          reservationId: 'RES-003',
          saleItemId: 'ITEM-3',
          productId: 'COFFEE',
          locationId: 'ST-001',
          quantity: 1,
        }),
      ]),
      ...changes,
    });
  const checkout = checkoutWith();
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
  const cardUnknown = (
    reason = 'PAYMENT_RESPONSE_TIMEOUT',
    paymentId = 'PAY-001',
  ): CardExecutionEvidence =>
    Object.freeze({ paymentId, outcome: 'UNKNOWN' as const, reason });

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
  /** New evidence about the original operation of PAY-001. */
  const resolutionOf = (
    inspectionEvidence: CardExecutionEvidence | CashExecutionEvidence,
    originalExecution: PaymentExecutionEvidence = cardExecution(cardUnknown()),
    paymentId = 'PAY-001',
  ): PaymentResolutionEvidence =>
    Object.freeze({ paymentId, originalExecution, inspectionEvidence });
  /** The normalized result of PAY-001 (CARD, 1210) with the outcome. */
  const resultOf = (
    outcome: PaymentMethodResult['outcome'],
    changes: Partial<PaymentMethodResult> = {},
  ): PaymentMethodResult => {
    const confirmed = outcome === 'SUCCEEDED' ? 1210 : 0;
    return Object.freeze({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CARD' as PaymentMethod,
      currency: 'EUR',
      requiredAmount: 1210,
      outcome,
      receivedAmount: confirmed,
      appliedAmount: confirmed,
      changeAmount: 0,
      reason: outcome === 'SUCCEEDED' ? null : 'CARD_DECLINED',
      ...changes,
    });
  };

  describe('commands and evidence', () => {
    it.each([null, undefined, 'PAY-001', 42])(
      'rejects %s as a command',
      (value) => {
        expect(() => invariants.validatePaymentCommand(bad(value))).toThrow(
          errorWith(PaymentProcessorErrorCode.INVALID_PAYMENT_COMMAND),
        );
      },
    );
    it('accepts an object command', () => {
      expect(() =>
        invariants.validatePaymentCommand({ paymentId: 'PAY-001' }),
      ).not.toThrow();
    });
    it('rejects a property the command may not carry', () => {
      expect(() =>
        invariants.validateCommandHasOnlyKnownProperties(
          bad({ paymentId: 'PAY-001', success: true }),
          ['paymentId'],
        ),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.UNEXPECTED_COMMAND_PROPERTY),
      );
      expect(() =>
        invariants.validateCommandHasOnlyKnownProperties(
          { paymentId: 'PAY-001' },
          ['paymentId'],
        ),
      ).not.toThrow();
    });
    it.each(['', '   ', null, 7])('rejects %s as a payment id', (value) => {
      expect(() => invariants.validatePaymentId(bad(value))).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_PAYMENT_ID),
      );
    });
    it('rejects missing execution evidence', () => {
      expect(() =>
        invariants.validateExecutionEvidence(bad(undefined)),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_EXECUTION_EVIDENCE),
      );
      expect(() =>
        invariants.validateExecutionEvidence(cardExecution(cardApproved())),
      ).not.toThrow();
    });
    it('rejects missing resolution evidence and its parts', () => {
      expect(() => invariants.validateResolutionEvidence(bad(null))).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_RESOLUTION_EVIDENCE),
      );
      expect(() => invariants.validateOriginalExecution(bad(null))).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_ORIGINAL_EXECUTION),
      );
      expect(() =>
        invariants.validateInspectionEvidence(bad('APPROVED')),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_INSPECTION_EVIDENCE),
      );
    });
    it('PPR-03: resolution evidence never carries a new charge', () => {
      expect(() =>
        invariants.validateResolutionEvidenceHasOnlyKnownProperties(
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
      expect(() =>
        invariants.validateResolutionEvidenceHasOnlyKnownProperties(
          resolutionOf(cardApproved()),
        ),
      ).not.toThrow();
    });
    it('PPR-02: resolution evidence names the original attempt', () => {
      const uncertain = paymentOf('PAY-001', 'UNCERTAIN');
      expect(() =>
        invariants.validateResolutionEvidenceMatchesPayment(
          resolutionOf(cardApproved(), undefined, 'PAY-002'),
          uncertain,
        ),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.RESOLUTION_PAYMENT_MISMATCH),
      );
      expect(() =>
        invariants.validateResolutionEvidenceMatchesPayment(
          resolutionOf(cardApproved(), undefined, 'pay-001'),
          uncertain,
        ),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.RESOLUTION_PAYMENT_MISMATCH),
      );
    });
  });

  describe('current payment', () => {
    it('PPE-01: delegates payment validation to Payment State', () => {
      expect(() =>
        invariants.validatePaymentState(paymentOf('PAY-001', 'PENDING')),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentState(
          paymentOf('PAY-001', 'PENDING', { requiredAmount: 0 }),
        ),
      ).toThrow(errorWith(PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT));
    });
    it('PPE-02: the command names the payment, case-sensitively', () => {
      const payment = paymentOf('PAY-001', 'PENDING');
      expect(() =>
        invariants.validateCommandMatchesPayment('PAY-001', payment),
      ).not.toThrow();
      expect(() =>
        invariants.validateCommandMatchesPayment('pay-001', payment),
      ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_ID_MISMATCH));
    });
    it.each(['SUCCEEDED', 'FAILED', 'CANCELLED'] as const)(
      'PPI-09: a %s payment is terminal',
      (status) => {
        expect(() =>
          invariants.validatePaymentIsNotTerminal(paymentOf('PAY-001', status)),
        ).toThrow(
          errorWith(PaymentProcessorErrorCode.PAYMENT_ALREADY_TERMINAL),
        );
      },
    );
    it.each(['PENDING', 'PROCESSING', 'UNCERTAIN'] as const)(
      'a %s payment is not terminal',
      (status) => {
        expect(() =>
          invariants.validatePaymentIsNotTerminal(paymentOf('PAY-001', status)),
        ).not.toThrow();
      },
    );
    it.each(['PROCESSING', 'UNCERTAIN'] as const)(
      'PPE-03: a %s payment cannot start execution',
      (status) => {
        expect(() =>
          invariants.validatePaymentCanStartExecution(
            paymentOf('PAY-001', status),
          ),
        ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_NOT_PENDING));
      },
    );
    it('PPE-03: a PENDING payment can start execution', () => {
      expect(() =>
        invariants.validatePaymentCanStartExecution(
          paymentOf('PAY-001', 'PENDING'),
        ),
      ).not.toThrow();
    });
    it('only a PROCESSING payment receives an outcome', () => {
      expect(() =>
        invariants.validatePaymentIsProcessing(
          paymentOf('PAY-001', 'PROCESSING'),
        ),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentIsProcessing(
          paymentOf('PAY-001', 'UNCERTAIN'),
        ),
      ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_NOT_PROCESSING));
    });
    it('PPR-01: only an UNCERTAIN payment is resolved', () => {
      expect(() =>
        invariants.validatePaymentIsUncertain(
          paymentOf('PAY-001', 'UNCERTAIN'),
        ),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentIsUncertain(
          paymentOf('PAY-001', 'PROCESSING'),
        ),
      ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_NOT_UNCERTAIN));
    });
  });

  describe('authoritative payment collection', () => {
    const pending = paymentOf('PAY-001', 'PENDING');
    it('the payment must be in the collection', () => {
      expect(() =>
        invariants.validatePaymentIsInCollection(pending, [pending]),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentIsInCollection(pending, [
          paymentOf('PAY-002', 'FAILED'),
        ]),
      ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_NOT_IN_COLLECTION));
    });
    it('the collection must be valid (Payment Manager)', () => {
      expect(() =>
        invariants.validatePaymentIsInCollection(pending, [pending, pending]),
      ).toThrow(errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_RECORD));
      expect(() =>
        invariants.validatePaymentIsInCollection(pending, bad(null)),
      ).toThrow(errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_COLLECTION));
    });
    it('the payment must equal its record', () => {
      expect(() =>
        invariants.validatePaymentIsAuthoritative(pending, [
          paymentOf('PAY-001', 'PENDING'),
        ]),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentIsAuthoritative(pending, [
          paymentOf('PAY-001', 'CANCELLED'),
        ]),
      ).toThrow(errorWith(PaymentProcessorErrorCode.STALE_PAYMENT_STATE));
    });
    it('PPE-07: the payment belongs to the checkout', () => {
      expect(() =>
        invariants.validatePaymentBelongsToCheckout(checkout, pending),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentBelongsToCheckout(
          checkout,
          paymentOf('PAY-001', 'PENDING', { checkoutId: 'CHK-002' }),
        ),
      ).toThrow(errorWith(PaymentProcessorErrorCode.PAYMENT_CHECKOUT_MISMATCH));
    });
  });

  describe('checkout', () => {
    it('PPE-04: delegates checkout validation to the Checkout State rules', () => {
      expect(() => invariants.validateCheckoutState(checkout)).not.toThrow();
      expect(() =>
        invariants.validateCheckoutState(checkoutWith({ requiredAmount: -1 })),
      ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_REQUIRED_AMOUNT));
    });
  });

  describe('outcomes', () => {
    it.each(['SUCCEEDED', 'FAILED', 'UNCERTAIN'] as const)(
      'accepts %s',
      (outcome) => {
        expect(() =>
          invariants.validateMethodOutcome(resultOf(outcome)),
        ).not.toThrow();
      },
    );
    it.each(['PENDING', 'APPROVED', undefined])('rejects %s', (outcome) => {
      expect(() =>
        invariants.validateMethodOutcome(resultOf(bad(outcome))),
      ).toThrow(errorWith(PaymentProcessorErrorCode.UNKNOWN_PAYMENT_OUTCOME));
    });
    it('PPR-02: the original execution must explain an unknown outcome', () => {
      expect(() =>
        invariants.validateOriginalExecutionWasUncertain(resultOf('UNCERTAIN')),
      ).not.toThrow();
      expect(() =>
        invariants.validateOriginalExecutionWasUncertain(resultOf('SUCCEEDED')),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.ORIGINAL_EXECUTION_NOT_UNCERTAIN),
      );
      expect(() =>
        invariants.validateOriginalExecutionWasUncertain(resultOf('FAILED')),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.ORIGINAL_EXECUTION_NOT_UNCERTAIN),
      );
    });
    it('only UNCERTAIN leaves the outcome unresolved', () => {
      expect(invariants.isResolvingOutcome(resultOf('SUCCEEDED'))).toBe(true);
      expect(invariants.isResolvingOutcome(resultOf('FAILED'))).toBe(true);
      expect(invariants.isResolvingOutcome(resultOf('UNCERTAIN'))).toBe(false);
    });
  });

  describe('checkout payment collection', () => {
    it('PPI-03: at most one unresolved attempt', () => {
      expect(() =>
        invariants.validateAtMostOneUnresolvedPayment([
          paymentOf('PAY-001', 'FAILED'),
          paymentOf('PAY-002', 'UNCERTAIN'),
        ]),
      ).not.toThrow();
      expect(() =>
        invariants.validateAtMostOneUnresolvedPayment([
          paymentOf('PAY-001', 'PENDING'),
          paymentOf('PAY-002', 'UNCERTAIN'),
        ]),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.MULTIPLE_UNRESOLVED_PAYMENTS),
      );
    });
    it('PPI-04: no unresolved attempt beside a success', () => {
      expect(() =>
        invariants.validateNoUnresolvedPaymentBesideSuccess([
          paymentOf('PAY-001', 'SUCCEEDED'),
          paymentOf('PAY-002', 'CANCELLED'),
        ]),
      ).not.toThrow();
      expect(() =>
        invariants.validateNoUnresolvedPaymentBesideSuccess([
          paymentOf('PAY-001', 'SUCCEEDED'),
          paymentOf('PAY-002', 'UNCERTAIN'),
        ]),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.SUCCESSFUL_AND_UNRESOLVED_PAYMENTS),
      );
    });
    it('PPI-10: a zero-total checkout has no attempts', () => {
      const free = checkoutWith({ requiredAmount: 0 });
      expect(() =>
        invariants.validateZeroTotalCheckoutHasNoPayments(free, []),
      ).not.toThrow();
      expect(() =>
        invariants.validateZeroTotalCheckoutHasNoPayments(free, [
          paymentOf('PAY-001', 'FAILED'),
        ]),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.ZERO_TOTAL_CHECKOUT_HAS_PAYMENTS),
      );
      expect(() =>
        invariants.validateZeroTotalCheckoutHasNoPayments(checkout, [
          paymentOf('PAY-001', 'FAILED'),
        ]),
      ).not.toThrow();
    });
    it.each([
      ['PENDING', true],
      ['PROCESSING', true],
      ['UNCERTAIN', true],
      ['SUCCEEDED', false],
      ['FAILED', false],
      ['CANCELLED', false],
    ] as const)('%s unresolved: %s', (status, unresolved) => {
      expect(invariants.isUnresolvedPayment(paymentOf('PAY-001', status))).toBe(
        unresolved,
      );
    });
    it('requiresNoPayment', () => {
      expect(
        invariants.requiresNoPayment(checkoutWith({ requiredAmount: 0 })),
      ).toBe(true);
      expect(invariants.requiresNoPayment(checkout)).toBe(false);
    });
    it.each([
      [0, null, null, 'NOT_REQUIRED'],
      [1210, 'SUCCEEDED', null, 'SATISFIED'],
      [1210, null, 'UNCERTAIN', 'UNRESOLVED'],
      [1210, null, null, 'NO_PAYMENT'],
    ] as const)(
      'total %s, success %s, unresolved %s: %s',
      (requiredAmount, success, unresolved, condition) => {
        expect(
          invariants.determinePaymentCondition(
            checkoutWith({ requiredAmount }),
            success ? paymentOf('PAY-001', success) : null,
            unresolved ? paymentOf('PAY-002', unresolved) : null,
          ),
        ).toBe(condition satisfies CheckoutPaymentCondition);
      },
    );
  });
});
