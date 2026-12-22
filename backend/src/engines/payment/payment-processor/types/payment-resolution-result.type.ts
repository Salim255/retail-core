import { PaymentMethodResult } from '../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentResolutionEvidence } from './payment-resolution-evidence.type.js';

/**
 * The outcome of a resolution. When the evidence is still inconclusive,
 * the payment is the unchanged UNCERTAIN one and resolved is false; the
 * evidence is still returned, as it may help a later resolution. Deeply
 * immutable.
 */
export interface PaymentResolutionResult {
  /** SUCCEEDED, FAILED, or the unchanged UNCERTAIN payment. */
  readonly payment: PaymentState;
  /** The normalized result of the inspection. */
  readonly methodResult: PaymentMethodResult;
  /** The resolution evidence, original execution included, preserved. */
  readonly evidence: PaymentResolutionEvidence;
  /** True once the original outcome is established. */
  readonly resolved: boolean;
}
