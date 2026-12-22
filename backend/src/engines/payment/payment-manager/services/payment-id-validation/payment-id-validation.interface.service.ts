import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';

/**
 * Payment ID Validation: every payment attempt has its own permanent
 * identity. Ids are globally unique across sales, locations, checkouts,
 * methods and statuses, and are never reused: PAY-001 stays taken even
 * after it FAILED or was CANCELLED. Ids are opaque and case-sensitive.
 */
export abstract class PaymentIdValidationService {
  /**
   * Id format -> valid payment collection -> id unused.
   * @throws InvalidPaymentManagementError: INVALID_PAYMENT_ID,
   *   INVALID_PAYMENT_COLLECTION, DUPLICATE_PAYMENT_RECORD or
   *   DUPLICATE_PAYMENT_ID.
   * @throws InvalidPaymentStateError if a payment record is invalid.
   */
  abstract assertPaymentIdIsUnique(
    paymentId: string,
    existingPayments: readonly PaymentState[],
  ): void;
}
