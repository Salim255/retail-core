import { PaymentResolutionEvidence } from './payment-resolution-evidence.type.js';

/** Resolves an UNCERTAIN payment from new evidence about its operation. */
export interface ResolvePaymentCommand {
  readonly paymentId: string;
  readonly evidence: PaymentResolutionEvidence;
}
