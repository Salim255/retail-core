import { PaymentMethodInput } from '../../payment-method-handler/types/payment-method-input.type.js';

/**
 * The trusted record of one monetary operation, as the Payment Method
 * Handler defines it: the method, the command that was executed (for cash,
 * the tender) and the evidence the controlled cash or card capability
 * produced. It is never a caller's `success: true`: only this evidence,
 * interpreted by the handler, can establish what happened.
 */
export type PaymentExecutionEvidence = PaymentMethodInput;
