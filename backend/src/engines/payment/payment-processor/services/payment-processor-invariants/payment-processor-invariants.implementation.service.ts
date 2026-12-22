import { CheckoutStateInvariantsService } from '../../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.interface.service.js';
import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { PaymentLifecycleManagerService } from '../../../payment-lifecycle-manager/services/payment-lifecycle-manager.interface.service.js';
import { PaymentManagerService } from '../../../payment-manager/services/payment-manager.interface.service.js';
import { PAYMENT_METHOD_OUTCOMES } from '../../../payment-method-handler/constants/payment-method-handler.constants.js';
import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { SUCCESSFUL_PAYMENT_STATUS } from '../../../payment-state/constants/payment-state.constants.js';
import { PaymentStateService } from '../../../payment-state/services/payment-state.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import {
  EXECUTION_STATUS,
  PAYMENT_NOT_REQUIRED_AMOUNT,
  RESOLUTION_EVIDENCE_FIELDS,
  RESOLVABLE_PAYMENT_STATUS,
  UNRESOLVED_PAYMENT_OUTCOME,
} from '../../constants/payment-processor.constants.js';
import { InvalidPaymentProcessingError } from '../../errors/payment-processor.errors.js';
import { CheckoutPaymentCondition } from '../../types/checkout-payment-condition.type.js';
import { PaymentExecutionEvidence } from '../../types/payment-execution-evidence.type.js';
import { PaymentProcessorErrorCode } from '../../types/payment-processor-error-code.enum.js';
import { PaymentResolutionEvidence } from '../../types/payment-resolution-evidence.type.js';
import {
  arePaymentStatesEqual,
  hasOnlyFields,
  isNonBlankString,
  isObject,
} from '../../utils/payment-processor.utils.js';
import {
  PaymentProcessorCommand,
  PaymentProcessorInvariantsService,
} from './payment-processor-invariants.interface.service.js';

export class PaymentProcessorInvariantsServiceImpl extends PaymentProcessorInvariantsService {
  constructor(
    private readonly paymentState: PaymentStateService,
    private readonly paymentManager: PaymentManagerService,
    private readonly paymentLifecycle: PaymentLifecycleManagerService,
    private readonly checkoutStateInvariants: CheckoutStateInvariantsService,
  ) {
    super();
  }

  // ---------- commands and evidence
  validatePaymentCommand(command: PaymentProcessorCommand): void {
    if (!isObject(command)) {
      this.fail(PaymentProcessorErrorCode.INVALID_PAYMENT_COMMAND);
    }
  }

  validateCommandHasOnlyKnownProperties(
    command: PaymentProcessorCommand,
    fields: readonly string[],
  ): void {
    if (!hasOnlyFields(command, fields)) {
      this.fail(PaymentProcessorErrorCode.UNEXPECTED_COMMAND_PROPERTY);
    }
  }

  validatePaymentId(paymentId: string): void {
    if (!isNonBlankString(paymentId)) {
      this.fail(PaymentProcessorErrorCode.INVALID_PAYMENT_ID);
    }
  }

  validateExecutionEvidence(evidence: PaymentExecutionEvidence): void {
    if (!isObject(evidence)) {
      this.fail(PaymentProcessorErrorCode.INVALID_EXECUTION_EVIDENCE);
    }
  }

  validateResolutionEvidence(evidence: PaymentResolutionEvidence): void {
    if (!isObject(evidence)) {
      this.fail(PaymentProcessorErrorCode.INVALID_RESOLUTION_EVIDENCE);
    }
  }

  validateResolutionEvidenceHasOnlyKnownProperties(
    evidence: PaymentResolutionEvidence,
  ): void {
    if (!hasOnlyFields(evidence, RESOLUTION_EVIDENCE_FIELDS)) {
      this.fail(
        PaymentProcessorErrorCode.UNEXPECTED_RESOLUTION_EVIDENCE_PROPERTY,
      );
    }
  }

  validateOriginalExecution(originalExecution: PaymentExecutionEvidence): void {
    if (!isObject(originalExecution)) {
      this.fail(PaymentProcessorErrorCode.INVALID_ORIGINAL_EXECUTION);
    }
  }

  validateInspectionEvidence(
    inspectionEvidence: PaymentResolutionEvidence['inspectionEvidence'],
  ): void {
    if (!isObject(inspectionEvidence)) {
      this.fail(PaymentProcessorErrorCode.INVALID_INSPECTION_EVIDENCE);
    }
  }

  validateResolutionEvidenceMatchesPayment(
    evidence: PaymentResolutionEvidence,
    payment: PaymentState,
  ): void {
    if (evidence.paymentId !== payment.paymentId) {
      this.fail(PaymentProcessorErrorCode.RESOLUTION_PAYMENT_MISMATCH);
    }
  }

  // ---------- current payment
  validatePaymentState(payment: PaymentState): void {
    this.paymentState.validatePaymentState(payment);
  }

  validateCommandMatchesPayment(
    paymentId: string,
    payment: PaymentState,
  ): void {
    if (paymentId !== payment.paymentId) {
      this.fail(PaymentProcessorErrorCode.PAYMENT_ID_MISMATCH);
    }
  }

  validatePaymentIsNotTerminal(payment: PaymentState): void {
    if (this.paymentLifecycle.isTerminalPayment(payment)) {
      this.fail(PaymentProcessorErrorCode.PAYMENT_ALREADY_TERMINAL);
    }
  }

  validatePaymentCanStartExecution(payment: PaymentState): void {
    if (!this.paymentLifecycle.canTransitionTo(payment, EXECUTION_STATUS)) {
      this.fail(PaymentProcessorErrorCode.PAYMENT_NOT_PENDING);
    }
  }

  validatePaymentIsProcessing(payment: PaymentState): void {
    if (payment.status !== EXECUTION_STATUS) {
      this.fail(PaymentProcessorErrorCode.PAYMENT_NOT_PROCESSING);
    }
  }

  validatePaymentIsUncertain(payment: PaymentState): void {
    if (payment.status !== RESOLVABLE_PAYMENT_STATUS) {
      this.fail(PaymentProcessorErrorCode.PAYMENT_NOT_UNCERTAIN);
    }
  }

  // ---------- authoritative payment collection
  validatePaymentIsInCollection(
    payment: PaymentState,
    payments: readonly PaymentState[],
  ): void {
    if (!this.paymentManager.findPaymentById(payment.paymentId, payments)) {
      this.fail(PaymentProcessorErrorCode.PAYMENT_NOT_IN_COLLECTION);
    }
  }

  validatePaymentIsAuthoritative(
    payment: PaymentState,
    payments: readonly PaymentState[],
  ): void {
    const record = this.paymentManager.findPaymentById(
      payment.paymentId,
      payments,
    );
    if (!record || !arePaymentStatesEqual(record, payment)) {
      this.fail(PaymentProcessorErrorCode.STALE_PAYMENT_STATE);
    }
  }

  validatePaymentBelongsToCheckout(
    checkout: CheckoutState,
    payment: PaymentState,
  ): void {
    if (payment.checkoutId !== checkout.checkoutId) {
      this.fail(PaymentProcessorErrorCode.PAYMENT_CHECKOUT_MISMATCH);
    }
  }

  // ---------- checkout
  validateCheckoutState(checkout: CheckoutState): void {
    this.checkoutStateInvariants.validateCheckoutState(checkout);
  }

  // ---------- outcomes
  validateMethodOutcome(result: PaymentMethodResult): void {
    if (!PAYMENT_METHOD_OUTCOMES.includes(result.outcome)) {
      this.fail(PaymentProcessorErrorCode.UNKNOWN_PAYMENT_OUTCOME);
    }
  }

  validateOriginalExecutionWasUncertain(
    originalResult: PaymentMethodResult,
  ): void {
    if (this.isResolvingOutcome(originalResult)) {
      this.fail(PaymentProcessorErrorCode.ORIGINAL_EXECUTION_NOT_UNCERTAIN);
    }
  }

  isResolvingOutcome(result: PaymentMethodResult): boolean {
    return result.outcome !== UNRESOLVED_PAYMENT_OUTCOME;
  }

  // ---------- checkout payment collection
  validateAtMostOneUnresolvedPayment(
    checkoutPayments: readonly PaymentState[],
  ): void {
    if (this.countUnresolved(checkoutPayments) > 1) {
      this.fail(PaymentProcessorErrorCode.MULTIPLE_UNRESOLVED_PAYMENTS);
    }
  }

  validateNoUnresolvedPaymentBesideSuccess(
    checkoutPayments: readonly PaymentState[],
  ): void {
    const hasSuccess = checkoutPayments.some(
      (payment) => payment.status === SUCCESSFUL_PAYMENT_STATUS,
    );
    if (hasSuccess && this.countUnresolved(checkoutPayments) > 0) {
      this.fail(PaymentProcessorErrorCode.SUCCESSFUL_AND_UNRESOLVED_PAYMENTS);
    }
  }

  validateZeroTotalCheckoutHasNoPayments(
    checkout: CheckoutState,
    checkoutPayments: readonly PaymentState[],
  ): void {
    if (this.requiresNoPayment(checkout) && checkoutPayments.length > 0) {
      this.fail(PaymentProcessorErrorCode.ZERO_TOTAL_CHECKOUT_HAS_PAYMENTS);
    }
  }

  isUnresolvedPayment(payment: PaymentState): boolean {
    return this.paymentLifecycle.isUnresolvedPayment(payment);
  }

  requiresNoPayment(checkout: CheckoutState): boolean {
    return checkout.requiredAmount === PAYMENT_NOT_REQUIRED_AMOUNT;
  }

  determinePaymentCondition(
    checkout: CheckoutState,
    successfulPayment: PaymentState | null,
    unresolvedPayment: PaymentState | null,
  ): CheckoutPaymentCondition {
    if (this.requiresNoPayment(checkout)) {
      return 'NOT_REQUIRED';
    }
    if (successfulPayment) {
      return 'SATISFIED';
    }
    return unresolvedPayment ? 'UNRESOLVED' : 'NO_PAYMENT';
  }

  private countUnresolved(payments: readonly PaymentState[]): number {
    return payments.filter((payment) => this.isUnresolvedPayment(payment))
      .length;
  }

  private fail(code: PaymentProcessorErrorCode): never {
    throw new InvalidPaymentProcessingError(code);
  }
}
