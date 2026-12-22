import { PaymentExecutionEvidence } from './payment-execution-evidence.type.js';

/** Hands the evidence of a PROCESSING payment's operation to the processor. */
export interface ProcessPaymentOutcomeCommand {
  readonly paymentId: string;
  readonly evidence: PaymentExecutionEvidence;
}
