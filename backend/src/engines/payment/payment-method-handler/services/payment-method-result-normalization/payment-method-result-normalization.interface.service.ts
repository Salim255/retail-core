import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';

/** The amounts a successful payment confirmed, in cents. */
export interface ConfirmedPaymentAmounts {
  readonly receivedAmount: number;
  readonly appliedAmount: number;
  readonly changeAmount: number;
}

/**
 * Payment Method Result Normalization: turns a method-specific outcome
 * into the common PaymentMethodResult, so the Payment Processor never
 * needs cash or card arithmetic. Identity, sale, checkout, method,
 * currency and required amount are copied from the payment (PMH-01..05);
 * every result is checked against PMH-06..10 and frozen. The payment is
 * never modified (PMH-12).
 */
export abstract class PaymentMethodResultNormalizationService {
  /**
   * @throws InvalidPaymentMethodHandlingError if the amounts break a
   *   result invariant.
   */
  abstract normalizeSucceeded(
    payment: PaymentState,
    amounts: ConfirmedPaymentAmounts,
  ): PaymentMethodResult;

  /** A FAILED result: nothing collected or retained. */
  abstract normalizeFailed(
    payment: PaymentState,
    reason: string,
  ): PaymentMethodResult;

  /**
   * An UNCERTAIN result. Its zero amounts do not prove that no money
   * moved: they say only that none is confirmed.
   */
  abstract normalizeUncertain(
    payment: PaymentState,
    reason: string,
  ): PaymentMethodResult;
}
