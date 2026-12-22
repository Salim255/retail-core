import { PaymentStatus } from './payment-status.type.js';

/**
 * The only fields a payment transition may change, prepared together and
 * validated as one resulting state. Omitted fields keep their value.
 */
export interface PaymentStateChanges {
  readonly status?: PaymentStatus;
  readonly receivedAmount?: number;
  readonly appliedAmount?: number;
  readonly changeAmount?: number;
}
