/**
 * The outcome produced by the controlled, simulated card capability. The
 * customer can never declare their own payment approved. Amounts are in
 * cents.
 */
export type CardExecutionEvidence =
  | {
      readonly paymentId: string;
      readonly outcome: 'APPROVED';
      readonly chargedAmount: number;
      readonly currency: string;
    }
  | {
      readonly paymentId: string;
      readonly outcome: 'DECLINED';
      readonly reason: string;
    }
  | {
      readonly paymentId: string;
      readonly outcome: 'UNKNOWN';
      readonly reason: string;
    };
