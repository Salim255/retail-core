import { PaymentMethod } from '../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';

/**
 * A monetary snapshot of a payment (cents). Small on purpose: the
 * validator never needs, or depends on, the complete Payment State.
 */
export interface PaymentAmountConsistencyInput {
  readonly method: PaymentMethod;
  readonly status: PaymentStatus;
  readonly requiredAmount: number;
  readonly receivedAmount: number;
  readonly appliedAmount: number;
  readonly changeAmount: number;
}
