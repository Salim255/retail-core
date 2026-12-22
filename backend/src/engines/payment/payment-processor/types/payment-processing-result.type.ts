import { PaymentMethodResult } from '../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentExecutionEvidence } from './payment-execution-evidence.type.js';

/**
 * The accepted outcome of an execution. The original evidence is kept:
 * the normalized amounts of a FAILED or UNCERTAIN result are zero and do
 * not say everything that happened. Deeply immutable.
 */
export interface PaymentProcessingResult {
  /** The payment after its lifecycle transition. */
  readonly payment: PaymentState;
  /** The normalized result from the Payment Method Handler. */
  readonly methodResult: PaymentMethodResult;
  /** The original execution evidence, preserved. */
  readonly evidence: PaymentExecutionEvidence;
}
