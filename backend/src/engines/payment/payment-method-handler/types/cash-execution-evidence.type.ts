/**
 * Trusted confirmation of a cash operation. Calculating change proves
 * nothing: only this evidence says the cash was received and the change
 * returned. It comes from trusted cashier confirmation or controlled
 * fixtures. Amounts are in cents.
 */
export type CashExecutionEvidence =
  | {
      readonly paymentId: string;
      readonly outcome: 'COMPLETED';
      readonly receivedAmount: number;
      readonly returnedChange: number;
    }
  | {
      readonly paymentId: string;
      readonly outcome: 'NOT_COLLECTED';
    }
  | {
      readonly paymentId: string;
      readonly outcome: 'UNKNOWN';
    };
