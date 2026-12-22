import { CardExecutionEvidence } from '../../payment-method-handler/types/card-execution-evidence.type.js';
import { CashExecutionEvidence } from '../../payment-method-handler/types/cash-execution-evidence.type.js';
import { PaymentExecutionEvidence } from './payment-execution-evidence.type.js';

/**
 * What was learned about the original operation of an UNCERTAIN payment.
 * It refers to the original attempt and carries its original execution
 * record; the inspection reports on that same operation. There is no new
 * command: resolution determines what happened, it never charges again.
 */
export interface PaymentResolutionEvidence {
  /** The original attempt being resolved. */
  readonly paymentId: string;
  /** The original execution whose outcome was unknown, preserved. */
  readonly originalExecution: PaymentExecutionEvidence;
  /**
   * Evidence about that same operation, in the method's own evidence
   * contract (e.g. a terminal inquiry or the cashier's confirmation).
   */
  readonly inspectionEvidence: CashExecutionEvidence | CardExecutionEvidence;
}
